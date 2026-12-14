from pathlib import Path
from tempfile import TemporaryDirectory

import uvicorn

from backend.app.main import Settings, create_app

with TemporaryDirectory() as folder:
    cfg = Settings(
        _env_file=None,
        storage=Path(folder),
        database_url=f"sqlite:///{folder}/test.db",
        enable_ai=False,
        enable_whatsapp=False,
        embedding_model=None,
    )
    uvicorn.run(create_app(cfg), host="127.0.0.1", port=8765)
