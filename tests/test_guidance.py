import json
from types import SimpleNamespace

import pytest

from backend.app.core.config import Settings
from backend.app.retrieval import answer


@pytest.fixture()
def cfg():
    return Settings(
        _env_file=None,
        enable_ai=True,
        ai_provider="gemini",
        ai_model="gemini-mock",
        gemini_api_key="dummy",
        embedding_model=None,
    )


@pytest.mark.parametrize(
    ("query", "expected"),
    [
        ("An online seller refused to refund my defective phone", "Rule 6(3)"),
        ("Unpaid salary for two months", "Section 45"),
        ("Police refused to register my FIR", "Section 173(4)"),
        ("RTI request, no reply after 40 days", "Section 19(1)"),
        ("Cheque bounced. How long to give notice?", "Section 138"),
        ("How do I attest an affidavit?", "Section 8(1)(e)"),
        ("Who qualifies for free legal aid?", "Section 12"),
    ],
)
def test_brief(cfg, query, expected):
    result = answer(cfg, query)
    assert expected in result["answer"]
    assert result["sections"][-1]["heading"] == "What to clarify"
    assert all(s["url"].startswith("https://") for s in result["sources"])
    assert len(result["answer"]) + sum(len(s["url"]) for s in result["sources"]) < 3900


@pytest.mark.parametrize(
    "query",
    [
        "Explain section 999 of the RTI Act",
        "Does RTI Rule 19 apply?",
        "police complaint under section 173(99)",
        "rent eviction",
        "legal notice",
        "unpaid salary and defective goods",
    ],
)
def test_unknown(cfg, query):
    assert not answer(cfg, query)["sources"]


def test_context(cfg):
    assert answer(cfg, "Can I appeal?", "I filed an RTI")["topic"] == "rti"


def test_gemini_guard(cfg, monkeypatch):
    calls = []
    data = {
        "application": "If the seller refused a return, the invoice may help establish who sold the phone.",
        "followup": "When did you first report the defect?",
        "relevant": True,
    }

    def create(**kwargs):
        calls.append(kwargs)
        return SimpleNamespace(
            choices=[SimpleNamespace(message=SimpleNamespace(content=json.dumps(data)))]
        )

    monkeypatch.setattr(
        "backend.app.retrieval.client_for",
        lambda cfg: SimpleNamespace(
            chat=SimpleNamespace(completions=SimpleNamespace(create=create))
        ),
    )
    q = "Seller refused a refund"
    local = answer(cfg, q)
    assert not calls
    result = answer(cfg, q, consent=True)
    assert (
        data["application"] in result["answer"]
        and result["sources"] == local["sources"]
    )
    assert len(calls) == 1
    data["application"] = "Under Section 999 you are guaranteed relief"
    rejected = answer(cfg, q, consent=True)
    assert "999" not in rejected["answer"] and "fallback" in rejected["mode"]
