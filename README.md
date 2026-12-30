<p align="center"><img src="presentation/images/banner-en.png" alt="VietQR Core SDK: Create and read VietQR transfer codes on your own server, with libraries, a gateway and plugins"></p>

# VietQR Core SDK

**English** · [Tiếng Việt](README.vi.md)

Open-source toolkit for VietQR, the QR format for NAPAS 247 bank transfers in Viet Nam, built on the EMVCo QR standard. It contains libraries for common languages, a Rust gateway that draws the QR images, and payment plugins for WooCommerce, WHMCS and HostBill. The code is created on your side, so account numbers and amounts are not sent to a QR service. Anyone who prints payment codes on invoices or checkout pages can use it; it does not confirm that money has arrived.

**Showcase**: [features, flow, components](presentation/SHOWCASE.md) · **Overview deck**: [PowerPoint](presentation/vietqr-core-sdk-en.pptx), [PDF](presentation/vietqr-core-sdk-en.pdf)

<p align="center"><img src="presentation/images/features-en.png" alt="What is in the toolkit: Create codes; Read codes; Gateway; Bank data; App links; Plugins"></p>

<p align="center">
<img src="presentation/images/shot-templates.png" width="49%" alt="The seven SVG templates of the gateway, sample account">
<img src="presentation/images/shot-studio.png" width="49%" alt="The studio page served by the gateway">
</p>

## How it works

<p align="center"><img src="presentation/images/flow-en.png" alt="Order → Payload → Image → Transfer → Matching"></p>

## Libraries

[![CI](https://github.com/hitechcloudvn/vietqr-core-sdk/actions/workflows/ci.yml/badge.svg)](https://github.com/hitechcloudvn/vietqr-core-sdk/actions/workflows/ci.yml)
[![Docker](https://github.com/hitechcloudvn/vietqr-core-sdk/actions/workflows/docker-publish.yml/badge.svg)](https://github.com/hitechcloudvn/vietqr-core-sdk/actions/workflows/docker-publish.yml)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

The packages are not on npm, PyPI, Packagist or crates.io. The name `vietqr` on PyPI belongs to another project, so install from this repository.

| Language | Folder | Install |
|---|---|---|
| Python | [`sdks/python`](sdks/python) | `pip install ./sdks/python` |
| Node.js, TypeScript | [`sdks/nodejs`](sdks/nodejs) | `cd sdks/nodejs && npm install && npm run build`, then `npm install <path>` in your project |
| PHP, Laravel | [`sdks/php`](sdks/php) | Composer path repository, package `vietqr/core-sdk` |
| Go | [`sdks/golang`](sdks/golang) | `replace` directive to a local clone, or `go get` of a commit |
| Rust | [`sdks/rust`](sdks/rust) | `vietqr = { path = "…/sdks/rust" }` (the crate reads `data/` of the repository) |
| .NET | [`sdks/dotnet`](sdks/dotnet) | Project reference to `VietQR.Core` |
| C, C++, Dart, Ruby, Kotlin, Swift | [`sdks/`](sdks) | Build from the folder of the language |

These twelve libraries have tests that run in CI. [`sdks/java`](sdks/java) has tests but no CI job. The remaining folders hold short samples that build a payload; they have no tests, so check their output before you rely on it.

## Create and read a code

Python:

```python
from vietqr import VietQR

qr = (VietQR("970436", "1234567890")      # bank BIN or code, account number
      .with_amount(100000)
      .with_memo("ORDER 101")
      .build())

data = VietQR.decode(qr)
print(data.bin, data.account, data.amount, data.memo, data.is_valid)
```

Node.js:

```typescript
import { VietQR } from "@vietqr/core-sdk";

const qr = VietQR.build({ bank: "970436", account: "1234567890", amount: 100000, memo: "ORDER 101" });
console.log(VietQR.decode(qr));
```

PHP:

```php
use VietQR\VietQR;

$qr = VietQR::create('970436', '1234567890')->withAmount(100000)->withMemo('ORDER 101')->build();
print_r(VietQR::decode($qr));
```

Go:

```go
import vietqr "github.com/hitechcloudvn/vietqr-core-sdk/sdks/golang"

qr, err := vietqr.Build(vietqr.VietQrRequest{
    BankBinOrCode: "970436", AccountNumber: "1234567890", Amount: 100000, Memo: "ORDER 101",
})
data := vietqr.DecodePayload(qr)
```

Rust:

```rust
use vietqr::emvco::{build_payload, decode_payload, VietQrRequest};

let qr = build_payload(&VietQrRequest::new("970436", "1234567890").amount(100_000).memo("ORDER 101"))?;
let data = decode_payload(&qr);
```

C#:

```csharp
using VietQR.Core;

var qr = VietQR.Core.VietQR.Create("970436", "1234567890").WithAmount(100000).WithMemo("ORDER 101").Build();
var data = VietQR.Core.VietQR.Decode(qr);
```

For a transfer to a card, set the service type to `QRIBFTTC`. Libraries strip Vietnamese accents from the note and limit its length, because banks do not accept every character.

## Gateway

`vietqr-gateway` is an HTTP server in Rust. It draws the QR images, lists banks, reads codes and serves a studio page where staff can create a code by hand.

```bash
cd server
cargo run --release        # http://localhost:8080
```

Prebuilt binaries for Linux, macOS and Windows are attached to the [releases](https://github.com/hitechcloudvn/vietqr-core-sdk/releases), together with `SHA256SUMS.txt`.

Use an image in a page or an e-mail:

```html
<img src="https://qr.example.com/image/970436-1234567890-compact2.svg?amount=100000&addInfo=ORDER101&accountName=NGUYEN+VAN+A" alt="VietQR">
```

| Route | Use |
|---|---|
| `GET /image/{bank}-{account}-{template}.svg` or `.png` | QR image |
| `GET` or `POST /api/v1/generate` | Payload, image link and app link as JSON |
| `GET` or `POST /api/v1/decode` | Fields of a payload |
| `GET /api/v1/banks`, `/api/v1/banks/search?q=` | Bank list |
| `GET /api/v1/deeplinks`, `/pay` | App links and the page that opens a banking app |
| `GET /studio` | Studio page |
| `GET /health`, `/metrics` | Monitoring |

Templates: `compact2` (default), `compact`, `qr_only`, `print`, `loax`, `vietqr_pro`, `payos`. Prefer SVG, or `print` for PNG: in v1.0.0 the PNG of the other templates has wrong colours. The code is white, the background depends on the viewer, and scanners that do not read inverted codes fail.

| Variable | Meaning |
|---|---|
| `PORT` | Port, default `8080` |
| `DOMAIN`, `SCHEME` | Public address used in links |
| `REDIRECT_RASTER_TO_SVG` | Answer PNG requests with a redirect to SVG |

The gateway is meant for an internal network. Put it behind your reverse proxy and control access there; do not expose its port to the Internet.

## Deployment

Docker Compose with Caddy, which requests the certificate:

```bash
cd deploy/docker
cp .env.example .env       # set DOMAIN and ACME_EMAIL
docker compose -f docker-compose.prod.yml up -d --build
```

Linux service: build the gateway first, then run the installer as root. It copies `server/target/release/vietqr-gateway` and creates `vietqr.service`.

```bash
(cd server && cargo build --release)
sudo bash deploy/linux/install.sh --domain qr.example.com
```

Without a local build the installer tries to download a binary, and the address in the script does not point to this organisation. Build first, or place a binary from our releases next to the script. More in the [deployment guide](docs/en/deployment.md).

## Plugins

| Platform | Folder | Notes |
|---|---|---|
| WordPress, WooCommerce | [`plugins/wordpress-woocommerce`](plugins/wordpress-woocommerce/README.md) | Shows the code at checkout and waits for the order status |
| WHMCS | [`plugins/whmcs`](plugins/whmcs/README.md) | Gateway module with callback |
| HostBill | [`plugins/hostbill`](plugins/hostbill/README.md) | Payment module with callback |

Each plugin marks an invoice as paid when a webhook with the right note and amount arrives. The webhook must come from a service that watches your bank account. **Always set the webhook secret:** without it the callback accepts any request.

## Documentation

- [Architecture](docs/en/architecture.md)
- [EMVCo and NAPAS 247 format](docs/en/emvco-specs.md)
- [Libraries](docs/en/sdk-guides.md)
- [HTTP API](docs/en/api-reference.md) and [OpenAPI](docs/openapi.yaml)
- [Plugins](docs/en/plugins.md)
- [Changelog](CHANGELOG.md)

`docs/index.html` is a studio that runs in the browser without the gateway. Open it through a local web server, for example `python3 -m http.server -d docs`.

## Trademarks

VietQR and NAPAS 247 are names and logos of their owners; see [vietqr.net](https://vietqr.net) and [napas.com.vn](https://napas.com.vn). Bank and wallet logos belong to the banks and wallets. This project is not a product of NAPAS.

## License

MIT, see [LICENSE](LICENSE). Copyright (c) 2026 VietQR Core SDK Contributors. Maintained by HiTechCloud Vietnam and Pho Tue SoftWare Solutions JSC.

## Project documents

[License](LICENSE) · [Security policy](SECURITY.md) · [Contributing](CONTRIBUTING.md) · [Code of conduct](CODE_OF_CONDUCT.md) · [Support](SUPPORT.md) · [Changelog](CHANGELOG.md)
