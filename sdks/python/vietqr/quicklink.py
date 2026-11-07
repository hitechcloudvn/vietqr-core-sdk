import urllib.parse
from typing import Optional
from .banks import normalize_to_bin

def generate_quicklink(
    bank_bin_or_code: str,
    account: str,
    template: str = "compact2",
    amount: int = 0,
    memo: Optional[str] = None,
    account_name: Optional[str] = None,
    base_url: str = "/image"
) -> str:
    """
    Generates a link-based QR image URL hosted on your self-hosted server/domain.
    Defaults to relative '/image' path.
    """
    base = base_url.rstrip("/")
    bin_code = normalize_to_bin(bank_bin_or_code)
    url = f"{base}/{bin_code}-{account}-{template}.png"

    params = []
    if amount > 0:
        params.append(f"amount={amount}")
    if memo and memo.strip():
        params.append(f"addInfo={urllib.parse.quote(memo.strip())}")
    if account_name and account_name.strip():
        params.append(f"accountName={urllib.parse.quote(account_name.strip())}")

    if params:
        url += "?" + "&".join(params)

    return url
