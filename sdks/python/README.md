# VietQR Python SDK & CLI

Enterprise-grade Python 3.8+ package and CLI for **VietQR (NAPAS 247 & EMVCo)**.

## Installation

```bash
pip install vietqr-core
```

---

## 💻 Command Line Interface (CLI)

```bash
# 1. Generate standard EMVCo QR code string
vietqr generate --bank MB --account 0352350917 --amount 50000 --memo "Ung ho"

# 2. Verify CRC16 checksum
vietqr verify "00020101021238540010A00000072701240006970422011003523509170208QRIBFTTA53037045405500005802VN62110807Ung ho6304E64A"

# 3. Generate self-hosted QuickLink image URL
vietqr quicklink --bank VCB --account 0011002233 --amount 100000 --domain https://qr.yourdomain.com

# 4. Search banks
vietqr banks --query MB

# 5. Generate mobile banking deeplink
vietqr deeplink --bank 970422 --account 0352350917 --app mb --amount 50000
```

---

## 🐍 Python Library Usage

```python
from vietqr import VietQR, find_bank, verify_crc

# 1. Build standard NAPAS 247 payload
qr = (
    VietQR.create("970422", "0352350917")
    .with_amount(50000)
    .with_memo("THANH TOAN DON HANG")
    .with_account_name("NGUYEN VAN A")
)
payload = qr.build()

# 2. Checksum validation
is_valid = verify_crc(payload)

# 3. Generate QuickLink image URL
link = qr.to_quicklink("compact2", base_url="https://qr.yourdomain.com")
```

---

## ⚡ FastAPI Integration

```python
from fastapi import FastAPI
from vietqr.integrations.fastapi import get_vietqr_router

app = FastAPI()
app.include_router(get_vietqr_router(
    default_bank="970422",
    default_account="0352350917",
    gateway_url="https://qr.yourdomain.com"
))
```

Exposes:
- `POST /vietqr/generate`
- `GET /vietqr/quicklink`
- `GET /vietqr/banks`

---

## 🌶️ Flask Integration

```python
from flask import Flask
from vietqr.integrations.flask import get_vietqr_blueprint

app = Flask(__name__)
app.register_blueprint(get_vietqr_blueprint(
    default_bank="970422",
    default_account="0352350917",
    gateway_url="https://qr.yourdomain.com"
))
```
