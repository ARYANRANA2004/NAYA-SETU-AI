"""Choose one endpoint and its matching credential, with no cross-provider retries."""

from .core.config import Settings


def provider(cfg: Settings) -> str | None:
    if not cfg.enable_ai or not cfg.ai_model:
        return None
    if (
        cfg.ai_provider == "gemini"
        and cfg.gemini_api_key
        and cfg.ai_model.startswith("gemini-")
    ):
        return "Gemini"
    if (
        cfg.ai_provider == "openai"
        and cfg.openai_api_key
        and not cfg.ai_model.startswith("gemini-")
    ):
        return "OpenAI"
    return None


def client_for(cfg: Settings):
    from openai import OpenAI

    name = provider(cfg)
    if name == "Gemini":
        key = cfg.gemini_api_key
        url = "https://generativelanguage.googleapis.com/v1beta/openai/"
    elif name == "OpenAI":
        key = cfg.openai_api_key
        url = "https://api.openai.com/v1/"
    else:
        raise ValueError("AI provider unavailable")
    return OpenAI(
        api_key=key.get_secret_value(), base_url=url, timeout=20, max_retries=0
    )
