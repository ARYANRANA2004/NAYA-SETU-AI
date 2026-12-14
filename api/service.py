"""Vercel ASGI entry point. Never load a developer's local .env."""

from backend.app.core.config import Settings
from backend.app.main import create_app

app = create_app(
    Settings(
        _env_file=None,
        hosted=True,
        app_env="production",
        enable_whatsapp=False,
        embedding_model=None,
    )
)
