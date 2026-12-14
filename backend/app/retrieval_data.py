import json

from .core.config import ROOT

GUIDES = json.loads((ROOT / "knowledge_base/processed/guides.json").read_text())
