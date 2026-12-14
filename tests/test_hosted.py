import pytest
from fastapi.testclient import TestClient

from backend.app.main import Settings, create_app


@pytest.mark.parametrize("fmt", ["pdf", "docx"])
def test_hosted(tmp_path, fmt):
    cfg = Settings(
        _env_file=None,
        hosted=True,
        storage=tmp_path / "absent",
        receipt_secret="test",
        enable_ai=False,
        enable_whatsapp=False,
    )
    auth = {"Authorization": "Bearer " + "1" * 64}
    prefix = "/api/v1"
    with TestClient(create_app(cfg), headers=auth) as c:
        assert c.get(prefix + "/provider").json() == {"provider": None, "hosted": True}
        fields = c.get(prefix + "/documents/types").json()["affidavit"]["fields"]
        data = {
            "fields": {k: "Fictional" for k in fields},
            "type_id": "affidavit",
            "format": fmt,
        }
        url = prefix + "/documents/generate"
        data["preview"] = c.post(url, json=data).json()["text"]
        draft = c.post(url, json=data)
        assert draft.headers["content-disposition"].endswith(fmt + '"')
        review = c.post(
            prefix + "/analysis?type_id=affidavit",
            files={"file": ("test." + fmt, draft.content)},
        ).json()
    with TestClient(create_app(cfg), headers=auth) as c:
        edit = {
            "original_id": review["original_id"],
            "text": review["text"],
            "confirm": True,
            "format": fmt,
        }
        assert c.post(prefix + "/corrections", json=edit).status_code == 200
        assert (
            c.post(
                prefix + "/corrections",
                json=edit,
                headers={"Authorization": "Bearer " + "2" * 64},
            ).status_code
            == 404
        )
        assert (
            c.post(
                prefix + "/chat", json={"question": "Can I appeal?", "previous": "RTI"}
            ).json()["topic"]
            == "rti"
        )
        assert c.get(prefix + "/chat").json() == []
        assert not cfg.storage.exists()
