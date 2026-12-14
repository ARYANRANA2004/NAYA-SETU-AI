import hmac
import json

import pytest
from fastapi.testclient import TestClient

from backend.app.core.config import Settings
from backend.app.documents import TYPES
from backend.app.main import create_app

API = "/api/v1"


@pytest.fixture
def client(tmp_path):
    cfg = Settings(
        _env_file=None,
        storage=tmp_path,
        database_url=f"sqlite:///{tmp_path}/test.db",
        enable_ai=False,
        enable_whatsapp=False,
        embedding_model=None,
    )
    with TestClient(
        create_app(cfg), headers={"Authorization": "Bearer " + "a" * 64}
    ) as c:
        yield c


@pytest.mark.parametrize("identifier", list(TYPES))
@pytest.mark.parametrize("fmt", ["pdf", "docx"])
def test_workflow(identifier, fmt, client, tmp_path):
    spec = client.get(API + "/documents/types").json()[identifier]
    fields = {k: f"Example {i}" for i, k in enumerate(spec["fields"])}
    payload = {"type_id": identifier, "fields": fields, "format": fmt}
    url = API + "/documents/generate"
    preview = client.post(url, json=payload).json()
    assert preview["source"]["url"].startswith("https://")
    result = client.post(
        url, json={**payload, "preview": preview["text"] + "\nthe the end"}
    ).json()
    url = API + "/documents/" + result["id"] + "/download"
    assert (
        client.get(url, headers={"Authorization": "Bearer " + "b" * 64}).status_code
        == 404
    )
    raw = client.get(url).content
    assert raw.startswith(b"%PDF" if fmt == "pdf" else b"PK")
    a = client.post(
        API + "/analysis?type_id=" + identifier, files={"file": ("sample." + fmt, raw)}
    ).json()
    assert "DRAFT" in a["text"] and "the the" not in a["suggestion"]
    change = {"original_id": a["original_id"], "text": a["suggestion"], "format": fmt}
    assert client.post(API + "/corrections", json=change).status_code == 422
    assert (
        client.post(API + "/corrections", json={**change, "confirm": True}).status_code
        == 200
    )
    assert (tmp_path / "uploads" / a["original_id"]).read_bytes() == raw
    (tmp_path / "generated" / (result["id"] + "." + fmt)).write_bytes(b"modified")
    assert client.get(url).status_code == 409


def test_api(client):
    identifier = "legal_notice"
    assert client.get(API + "/health").json() == {"status": "ok"}
    assert len(client.get(API + "/documents/types").json()) == 6
    for key in ["invalid", "affidavit"]:
        assert (
            client.post(
                API + "/documents/generate", json={"type_id": key, "fields": {}}
            ).status_code
            == 422
        )
    assert (
        client.post(
            API + "/analysis?type_id=" + identifier,
            files={"file": ("bad.pdf", b"fake")},
        ).status_code
        == 422
    )
    assert client.post(API + "/chat", json={"question": "NALSA helpline"}).json()[
        "sources"
    ]
    assert not client.post(API + "/chat", json={"question": "astronomy"}).json()[
        "sources"
    ]
    assert len(client.get(API + "/chat").json()) == 2
    assert client.get(API + "/chat", headers={"Authorization": ""}).status_code == 401
    assert client.post(API + "/whatsapp/webhook", json={}).status_code == 503


def test_external(tmp_path, monkeypatch):
    from types import SimpleNamespace

    import httpx
    import openai

    cfg = Settings(
        _env_file=None,
        storage=tmp_path,
        database_url=f"sqlite:///{tmp_path}/test.db",
        enable_ai=True,
        openai_api_key="dummy",
        ai_model="mock",
        ai_provider="openai",
        embedding_model=None,
        enable_whatsapp=True,
        whatsapp_verify_token="verify",
        whatsapp_phone_number_id="123",
        meta_app_secret="fiction",
        whatsapp_access_token="dummy",
        graph_version="v0",
    )

    def completion(**kwargs):
        return SimpleNamespace(
            choices=[
                SimpleNamespace(
                    message=SimpleNamespace(
                        content='{"Date":"2026","Purpose":"invented","ids":[0,99]}'
                    )
                )
            ]
        )

    monkeypatch.setattr(
        openai,
        "OpenAI",
        lambda **kw: SimpleNamespace(
            chat=SimpleNamespace(completions=SimpleNamespace(create=completion))
        ),
    )
    sent = []

    async def send(self, url, **kwargs):
        sent.append(kwargs["json"])
        return httpx.Response(200, request=httpx.Request("POST", url))

    monkeypatch.setattr(httpx.AsyncClient, "post", send)
    with TestClient(
        create_app(cfg), headers={"Authorization": "Bearer " + "a" * 64}
    ) as c:
        r = c.post(
            API + "/documents/intake",
            json={"type_id": "affidavit", "notes": "2026", "consent": True},
        )
        assert r.json()["fields"] == {"Date": "2026"}
        url = API + "/whatsapp/webhook"
        assert (
            c.get(
                url + "?hub.mode=subscribe&hub.verify_token=verify&hub.challenge=42"
            ).text
            == "42"
        )
        raw = json.dumps(
            {
                "object": "whatsapp_business_account",
                "entry": [
                    {
                        "changes": [
                            {
                                "field": "messages",
                                "value": {
                                    "metadata": {"phone_number_id": "123"},
                                    "messages": [
                                        {
                                            "from": "900",
                                            "id": "wamid.example",
                                            "type": "text",
                                            "text": {"body": "NALSA helpline"},
                                        }
                                    ],
                                },
                            }
                        ]
                    }
                ],
            }
        ).encode()
        assert c.post(url, content=raw).status_code == 403
        sig = hmac.new(b"fiction", raw, "sha256").hexdigest()
        assert (
            c.post(
                url, content=raw, headers={"X-Hub-Signature-256": "sha256=" + sig}
            ).status_code
            == 200
        )
        assert "15100" in sent[0]["text"]["body"]
        assert (
            c.post(
                url, content=raw, headers={"X-Hub-Signature-256": "sha256=" + sig}
            ).status_code
            == 200
        )
        assert len(sent) == 1


def test_consent_and_reference_allowlist(tmp_path, monkeypatch):
    from types import SimpleNamespace

    import openai

    from backend.app.retrieval import answer

    calls = []

    def completion(**kwargs):
        calls.append(kwargs)
        return SimpleNamespace(
            choices=[SimpleNamespace(message=SimpleNamespace(content='{"ids":[0,99]}'))]
        )

    monkeypatch.setattr(
        openai,
        "OpenAI",
        lambda **kw: SimpleNamespace(
            chat=SimpleNamespace(completions=SimpleNamespace(create=completion))
        ),
    )
    cfg = Settings(
        _env_file=None,
        enable_ai=True,
        ai_provider="openai",
        ai_model="mock",
        openai_api_key="dummy",
        embedding_model=None,
    )
    assert answer(cfg, "NALSA helpline")["mode"] == "keyword"
    assert not calls
    result = answer(cfg, "NALSA helpline", consent=True)
    assert len(result["sources"]) == 1 and result["mode"] == "keyword + OpenAI"
    assert len(calls) == 1


def test_gemini_routing(tmp_path, monkeypatch):
    from types import SimpleNamespace

    import openai

    cfg = Settings(
        _env_file=None,
        storage=tmp_path,
        database_url=f"sqlite:///{tmp_path}/test.db",
        enable_ai=True,
        ai_provider="gemini",
        ai_model="gemini-3.1-flash-lite",
        openai_api_key="other",
        gemini_api_key="dummy",
        embedding_model=None,
    )
    calls = []

    def factory(**kw):
        assert kw["api_key"] == "dummy"
        assert (
            kw["base_url"] == "https://generativelanguage.googleapis.com/v1beta/openai/"
        )

        def generate(**params):
            calls.append(params["model"])
            content = '{"Date":"2026"}' if len(calls) == 1 else '{"ids":[0]}'
            return SimpleNamespace(
                choices=[SimpleNamespace(message=SimpleNamespace(content=content))]
            )

        return SimpleNamespace(
            chat=SimpleNamespace(completions=SimpleNamespace(create=generate))
        )

    monkeypatch.setattr(openai, "OpenAI", factory)
    with TestClient(
        create_app(cfg), headers={"Authorization": "Bearer " + "a" * 64}
    ) as c:
        assert c.get(API + "/provider").json() == {"provider": "Gemini"}
        payload = {"type_id": "affidavit", "notes": "2026"}
        assert (
            c.post(API + "/documents/intake", json=payload).json()["mode"] == "guided"
        )
        assert not calls
        assert (
            c.post(API + "/documents/intake", json={**payload, "consent": True}).json()[
                "mode"
            ]
            == "Gemini"
        )
        assert (
            c.post(
                API + "/chat", json={"question": "NALSA helpline", "consent": True}
            ).json()["mode"]
            == "keyword + Gemini"
        )
        cfg.gemini_api_key = None
        assert c.get(API + "/provider").json()["provider"] is None
        assert len(calls) == 2


@pytest.mark.parametrize("kind", list(TYPES))
def test_draft_details(kind, client):
    spec = client.get(API + "/documents/types").json()[kind]
    fields = {k: f"Value-{i}" for i, k in enumerate(spec["fields"])}
    fields["Enclosures"] = "Receipt\nPhoto"
    fields[spec["narrative"]] = "First event\nSecond event"
    payload = {"type_id": kind, "fields": fields}
    path = API + "/documents/generate"
    text = client.post(path, json=payload).json()["text"]
    assert "Annexure 2. Photo" in text and "Signature of " in text
    if kind == "affidavit":
        assert "2. First event\n3. Second event" in text and "Verification" in text
    if kind == "rti_application":
        assert "1. First event\n2. Second event" in text
    assert (
        client.post(
            path, json={**payload, "preview": text.replace("First event", "")}
        ).status_code
        == 422
    )
    fields["Date"] = "  "
    assert client.post(path, json=payload).status_code == 422


def test_gemini_wording(tmp_path, monkeypatch):
    from types import SimpleNamespace

    cfg = Settings(
        _env_file=None,
        storage=tmp_path,
        database_url=f"sqlite:///{tmp_path}/test.db",
        enable_ai=True,
        ai_provider="gemini",
        ai_model="gemini-fake",
        gemini_api_key="dummy",
        embedding_model=None,
    )
    calls = []

    def generate(**kw):
        calls.append(kw)
        content = json.dumps(
            {"text": "I paid 20." if len(calls) == 1 else "I paid 500."}
        )
        return SimpleNamespace(
            choices=[SimpleNamespace(message=SimpleNamespace(content=content))]
        )

    monkeypatch.setattr(
        "backend.app.drafting.client_for",
        lambda cfg: SimpleNamespace(
            chat=SimpleNamespace(completions=SimpleNamespace(create=generate))
        ),
    )
    with TestClient(
        create_app(cfg), headers={"Authorization": "Bearer " + "c" * 64}
    ) as c:
        path = API + "/documents/wording"
        payload = {"type_id": "affidavit", "text": "Paid 20."}
        assert c.post(path, json=payload).status_code == 422
        assert not calls
        payload["consent"] = True
        assert c.post(path, json=payload).json() == {"suggestion": "I paid 20."}
        assert c.post(path, json=payload).status_code == 422
        assert len(calls) == 2


def test_layout():
    from io import BytesIO

    import pymupdf
    from docx import Document

    from backend.app.documents import render

    text = "Legal Notice\n" + ("Payment of ₹500\n" * 90)
    with pymupdf.open(stream=render(text, "pdf"), filetype="pdf") as pdf:
        assert len(pdf) > 1 and abs(pdf[0].rect.width - 595) < 1
        for i, page in enumerate(pdf, 1):
            assert "DRAFT" in page.get_text() and f"Page {i}" in page.get_text()
        assert "INR 500" in pdf[0].get_text()
    doc = Document(BytesIO(render(text, "docx")))
    assert round(doc.sections[0].page_width.mm) == 210
    assert "PAGE" in doc.sections[0].footer._element.xml
    assert "₹500" in doc.paragraphs[2].text
