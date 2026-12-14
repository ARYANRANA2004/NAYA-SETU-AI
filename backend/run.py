import uvicorn

from .app.core.config import Settings
from .app.main import create_app

if __name__ == "__main__":
    cfg = Settings()
    uvicorn.run(create_app(cfg), host=cfg.app_host, port=cfg.app_port, access_log=False)
