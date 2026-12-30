<p align="center"><img src="images/banner-en.png" alt="VietQR Core SDK"></p>

# VietQR Core SDK: showcase

**English** · [Tiếng Việt](SHOWCASE.vi.md) · [Back to README](../README.md)

Create and read VietQR transfer codes on your own server, with libraries, a gateway and plugins.

Download: [PowerPoint](vietqr-core-sdk-en.pptx) · [PDF](vietqr-core-sdk-en.pdf)

## Keep payment details on your own server

| Before | With this project |
| --- | --- |
| QR images come from an outside service | Your code or your own gateway draws them |
| Customers type the account number, amount and note | The banking app fills them in from the code |
| A scanned code is just a long string | decode returns bank, account, amount and note |

## What is in the toolkit

<img src="images/features-en.png" alt="Create codes; Read codes; Gateway; Bank data; App links; Plugins">

## Screenshots

**The seven SVG templates of the gateway, sample account**

<img src="../presentation/images/shot-templates.png" alt="The seven SVG templates of the gateway, sample account">

**The studio page served by the gateway**

<img src="../presentation/images/shot-studio.png" alt="The studio page served by the gateway">

## From an order to a transfer

<img src="images/flow-en.png" alt="Order → Payload → Image → Transfer → Matching">

## What is in the repository

| Part | What it does |
| --- | --- |
| sdks/ (12 tested libraries) | Rust, Go, Node.js, Python, PHP, .NET, C, C++, Dart, Ruby, Kotlin, Swift |
| sdks/ (other languages) | Java library with tests, plus short samples for about 40 more languages |
| server/ | vietqr-gateway, the HTTP server in Rust |
| plugins/ | WooCommerce, WHMCS and HostBill |
| deploy/ | Docker Compose, Linux service, Caddy and Nginx examples |
| data/, assets/ | Bank list, app links, logos and fonts |

## First code in Python

1. Install the Python library from the repository
2. Build a payload and read it back
3. Start the gateway if you need images

```bash
git clone https://github.com/hitechcloudvn/vietqr-core-sdk
cd vietqr-core-sdk && pip install ./sdks/python
python3 - <<'PY'
from vietqr import VietQR
qr = (VietQR("970436", "1234567890").with_amount(100000)
      .with_memo("ORDER 101").build())
print(qr)
print(VietQR.decode(qr).to_dict())
PY

# the image gateway, needs Rust
cd server && cargo run --release   # http://localhost:8080
```

## Good to know

- **It does not confirm payments.** Compare the transfer note with your bank statement or a webhook service
- **Prefer SVG images.** In v1.0.0 every PNG template except print has wrong colours: the code is white and scanners may miss it
- **Keep the gateway internal.** Put it behind your own proxy and control access there

## Deck preview

[<img src="images/deck-en.png" alt="Deck preview">](vietqr-core-sdk-en.pdf)
