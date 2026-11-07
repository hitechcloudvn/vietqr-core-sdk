import json
import os
import urllib.parse
from typing import Dict, List, Optional
from .banks import normalize_to_bin

_DEEPLINKS_FILE = os.path.join(os.path.dirname(__file__), "data", "deeplinks.json")

_deeplinks: List[dict] = []
_by_app: Dict[str, dict] = {}

def _load_deeplinks():
    global _deeplinks, _by_app
    if _deeplinks:
        return
    if os.path.exists(_DEEPLINKS_FILE):
        with open(_DEEPLINKS_FILE, "r", encoding="utf-8") as f:
            _deeplinks = json.load(f)
            for d in _deeplinks:
                _by_app[d["appId"].lower()] = d
                _by_app[d["bankCode"].lower()] = d
                _by_app[d["bin"]] = d

def get_all_deeplinks() -> List[dict]:
    _load_deeplinks()
    return list(_deeplinks)

def find_deeplink_app(app_id: str) -> Optional[dict]:
    _load_deeplinks()
    return _by_app.get(app_id.strip().lower())

def generate_deeplink(
    app_id: str,
    bank_bin_or_code: str,
    account: str,
    amount: int = 0,
    memo: Optional[str] = None,
    for_ios: bool = False
) -> str:
    app = find_deeplink_app(app_id)
    if not app:
        raise ValueError(f"Bank app '{app_id}' not found for deeplink")

    bin_code = normalize_to_bin(bank_bin_or_code)

    if for_ios and app.get("iosScheme"):
        scheme = app["iosScheme"]
        if app["appId"] == "mb":
            return f"{scheme}transfer?bank={urllib.parse.quote(bin_code)}&acc={urllib.parse.quote(account)}&amount={amount}"
        if app["appId"] == "bidv":
            return f"{scheme}payment?bank={urllib.parse.quote(bin_code)}&acc={urllib.parse.quote(account)}&amount={amount}"
        return scheme

    fallback = (
        f"/qr/pay?app={urllib.parse.quote(app['appId'])}"
        f"&ba={urllib.parse.quote(account)}@{urllib.parse.quote(bin_code)}"
        f"&am={amount}"
        f"&tn={urllib.parse.quote(memo or '')}"
    )

    return (
        f"intent://{app['androidIntentHost']}#Intent;"
        f"scheme={app['androidScheme']};package={app['androidPackage']};"
        f"S.browser_fallback_url={urllib.parse.quote(fallback)};end"
    )
