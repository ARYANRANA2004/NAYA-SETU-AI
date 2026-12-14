import pytest

from backend.app.core.config import Settings
from backend.app.retrieval import answer, index


def test_local_vector(tmp_path, monkeypatch):
    monkeypatch.setenv("HF_HUB_OFFLINE", "1")
    monkeypatch.setenv("ANONYMIZED_TELEMETRY", "False")
    pytest.importorskip("chromadb")
    st = pytest.importorskip("sentence_transformers")
    from sentence_transformers.sentence_transformer.modules.bow import BoW

    model = st.SentenceTransformer(
        modules=[BoW(["nalsa", "helpline", "police", "salary", "rti", "consumer"])]
    )
    model.save(str(tmp_path))
    result = answer(
        Settings(_env_file=None, embedding_model=tmp_path, enable_ai=False),
        "NALSA helpline",
    )
    assert result["mode"] == "semantic" and "15100" in result["answer"]
    index.cache_clear()
