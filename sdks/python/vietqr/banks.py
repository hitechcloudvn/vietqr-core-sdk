import json
import os
from typing import Dict, List, Optional

_BANKS_FILE = os.path.join(os.path.dirname(__file__), "data", "banks.json")

_banks: List[dict] = []
_by_bin: Dict[str, dict] = {}
_by_code: Dict[str, dict] = {}

def _load_banks():
    global _banks, _by_bin, _by_code
    if _banks:
        return
    if os.path.exists(_BANKS_FILE):
        with open(_BANKS_FILE, "r", encoding="utf-8") as f:
            _banks = json.load(f)
            for b in _banks:
                _by_bin[b["bin"].lower()] = b
                _by_code[b["code"].lower()] = b
                _by_code[b["shortName"].lower()] = b

def get_all_banks() -> List[dict]:
    _load_banks()
    return list(_banks)

def find_bank(code_or_bin: str) -> Optional[dict]:
    _load_banks()
    clean = code_or_bin.strip().lower()
    return _by_bin.get(clean) or _by_code.get(clean)

def normalize_to_bin(code_or_bin: str) -> str:
    b = find_bank(code_or_bin)
    return b["bin"] if b else code_or_bin.strip()
