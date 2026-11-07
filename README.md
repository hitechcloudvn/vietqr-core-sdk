# VietQR Core SDK (Enterprise PaaS & SaaS Solution)

<p align="center">
  <a href="https://vietqr.net" target="_blank" rel="noopener noreferrer">
    <img src="assets/brand/vietqr.png" alt="VietQR Official Standard" height="70" />
  </a>
  &emsp;&emsp;&emsp;&emsp;
  <a href="https://napas.com.vn" target="_blank" rel="noopener noreferrer">
    <img src="assets/brand/napas247.png" alt="NAPAS 247 Quick Transfer" height="70" />
  </a>
</p>

<p align="center">
  <strong>Standard NAPAS 247 &amp; EMVCo QR Code Infrastructure for Vietnam Banking Ecosystem</strong>
</p>

<p align="center">
  <a href="README.vi.md"><b>Tiếng Việt (Vietnamese)</b></a> | 
  <a href="docs/en/architecture.md"><b>Documentation (English)</b></a> | 
  <a href="docs/openapi.yaml"><b>OpenAPI Specification</b></a>
</p>

<p align="center">
  <a href="https://github.com/hitechcloud-vietnam/vietqr-core-sdk/actions/workflows/ci.yml"><img src="https://github.com/hitechcloud-vietnam/vietqr-core-sdk/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <a href="https://github.com/hitechcloud-vietnam/vietqr-core-sdk/actions/workflows/docker-publish.yml"><img src="https://github.com/hitechcloud-vietnam/vietqr-core-sdk/actions/workflows/docker-publish.yml/badge.svg" alt="Docker" /></a>
  <a href="https://github.com/hitechcloud-vietnam/vietqr-core-sdk/releases"><img src="https://img.shields.io/github/v/release/hitechcloud-vietnam/vietqr-core-sdk?include_prereleases" alt="Release" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="License: MIT" /></a>
  <img src="https://img.shields.io/badge/Platform-Linux%20|%20Windows%20|%20macOS-brightgreen.svg" alt="Platforms" />
  <img src="https://img.shields.io/badge/Architecture-x86%20|%20x64%20|%20ARMv7%20|%20ARM64-orange.svg" alt="Architecture" />
</p>

**VietQR Core SDK** is an enterprise-grade, high-performance polyglot SDK suite and self-hosted Gateway service complying strictly with the **Vietnamese National Standard NAPAS 247** and the international **EMVCo QR Code Specification for Payment Systems**.

Engineered for **PaaS & SaaS architectures**, it operates with **100% self-hosted local assets** (zero external calls to 3rd-party CDNs), binds seamlessly to custom domains, and provides out-of-the-box native SDKs across **13 programming languages** and major web frameworks (**Laravel, Node.js Express/Next.js, Python FastAPI/Flask, Go, .NET**).

---

## 🌟 Key Features

| Feature | Description |
| :--- | :--- |
| **Zero 3rd-Party Calls** | 100% of bank logos (62+ banks), brand badges, and fonts are hosted locally. Zero external dependency on `img.vietqr.io` or `cdn.vietqr.io`. |
| **Custom Domain Ready** | Automatic generation of image QuickLinks (`/image/{bin}-{acc}-{template}.png`) and Deeplink Hubs (`/qr/pay`) on your own branded domain. |
| **Ultra-Fast Gateway Engine** | Built in **Rust (Axum + Tokio)**. Capable of handling 50,000+ requests/sec with < 50MB RAM footprint. |
| **Polyglot SDKs (13 Languages)**| Native client libraries in **Rust**, **Go**, **Node.js/TypeScript**, **PHP**, **Java**, **Python**, **.NET C#**, **C (C99)**, **C++ (C++17)**, **Dart/Flutter**, **Kotlin**, **Swift**, and **Ruby**. |
| **Multi-QR Standards** | VietQR (NAPAS 247), VNPay-QR, MoMo QR, ZaloPay QR, ShopeePay QR, and EVN QR. |
| **Multi-Arch & Multi-OS** | Windows, Linux, and macOS supported across `x86`, `x64`, `ARMv7`, and `ARM64`. All builds handled via GitHub CI/CD matrix. |
| **Rich Card Templates** | 5 layout designs: `compact`, `compact2`, `qr_only`, `standee`, and `sepay`. |
| **44+ Banking & Wallet Deeplinks** | Direct URL schemes and Android intent URIs for 44+ Vietnamese mobile banking and wallet apps on iOS and Android. |
| **Enterprise Production Ready**| Complete Systemd unit, automated Linux installer, multi-stage Dockerfile, Docker Compose with automated Let's Encrypt SSL via Caddy/Nginx. |

---

## 📁 Repository Structure

```
vietqr-core-sdk/
├── assets/                       # Local offline assets (Zero 3rd-party dependencies)
│   ├── banks/                    # 62+ Bank logos in high-res PNG (indexed by BIN & Code)
│   ├── brand/                    # VietQR, NAPAS, PTN badges
│   └── fonts/                    # Roboto-Bold typography supporting Vietnamese diacritics
├── data/
│   ├── banks.json                # Canonical NAPAS bank catalog
│   └── deeplinks.json            # 44+ Mobile banking & wallet app URL schemes
├── sdks/                         # Multilingual SDK implementations
│   ├── c/                        # Pure C99 SDK (CMake, Shared/Static Library)
│   ├── cpp/                      # Modern C++17 Fluent SDK
│   ├── rust/                     # High-performance Rust crate
│   ├── golang/                   # Idiomatic Go package
│   ├── nodejs/                   # Node.js & TypeScript SDK
│   ├── php/                      # PHP 7.4 / 8.x Composer library
│   ├── java/                     # Java 11+ Maven library
│   ├── python/                   # Python 3.8+ package
│   ├── dotnet/                   # .NET Standard 2.0 / .NET 8 / .NET 9
│   ├── dart/                     # Dart & Flutter SDK
│   ├── kotlin/                   # Kotlin & Android SDK
│   ├── swift/                    # Swift & iOS SDK
│   └── ruby/                     # Ruby gem
├── server/                       # Rust Axum Gateway Engine (PaaS / SaaS)
│   ├── Cargo.toml
│   └── src/
│       ├── main.rs               # Gateway server entry point
│       ├── config.rs             # Domain, Port, Scheme, API Key loader
│       ├── emvco.rs              # EMVCo TLV encoder & CRC16 calculator
│       ├── canvas.rs             # Multi-template image renderer
│       ├── banks.rs              # In-memory bank catalog
│       ├── deeplink.rs           # In-memory deeplink scheme registry
│       ├── pay_hub.rs            # Interactive responsive Web Pay Hub
│       ├── routes.rs             # REST endpoints and QuickLink handler
│       └── ui/                   # Web Studio and Pay Hub UI templates
├── deploy/                       # Production deployment configurations
│   ├── docker/                   # Multi-arch Dockerfile & Docker Compose
│   ├── linux/                    # Automated shell installer & Systemd service
│   └── reverse-proxy/            # Caddy & Nginx reverse proxy templates
├── docs/                         # Comprehensive Bilingual Documentation
│   ├── vi/                       # Vietnamese documentation (Kiến trúc, Cài đặt, API, SDK)
│   ├── en/                       # English documentation (Architecture, Deployment, API, SDKs)
│   └── openapi.yaml              # Complete OpenAPI 3.0.3 specification
└── .github/workflows/            # Automated CI/CD workflows
    ├── ci.yml                    # Automated tests across all 9 SDKs
    ├── release-artifacts.yml     # Cross-platform compilation for 10 OS/CPU targets
    └── docker-publish.yml        # Multi-arch Docker build & push to GHCR
```

---

## ⚡ Quick Start: Deploying the Gateway (SaaS)

### Option A: Docker Compose with Automated Let's Encrypt SSL (Recommended)

1. Clone the repository and configure your custom domain:
   ```bash
   cd deploy/docker
   cp .env.example .env
   ```
2. Edit `.env` with your domain:
   ```ini
   DOMAIN=qr.yourdomain.com
   PORT=8080
   SCHEME=https
   ACME_EMAIL=admin@yourdomain.com
   ```
3. Start the stack:
   ```bash
   docker-compose -f docker-compose.prod.yml up -d
   ```
   *Caddy automatically requests and renews valid TLS certificates from Let's Encrypt and proxies traffic to the Gateway!*

---

### Option B: Native Linux Systemd Service

Install on any Linux distribution (Ubuntu, Debian, CentOS, RHEL, Alpine):
```bash
sudo bash deploy/linux/install.sh --domain qr.yourdomain.com --scheme https
```
The installer automatically detects CPU architecture (`x86_64`, `aarch64`, `armv7l`), deploys local bank assets, and registers `vietqr.service`.

Manage the service:
```bash
sudo systemctl status vietqr
sudo journalctl -u vietqr -f
```

---

## 🔗 QuickLinks & Deeplinks (Zero 3rd-Party)

### 1. Direct Image Embedding via URL
Embed payment QR codes directly into invoices, e-commerce checkouts, and emails:
```html
<img src="https://qr.yourdomain.com/image/970436-1234567890-compact2.png?amount=100000&addInfo=ORDER100&accountName=NGUYEN+VAN+A" alt="VietQR Payment" />
```

Supported templates: `compact`, `compact2`, `qr_only`, `standee`, `sepay`.

### 2. Interactive Mobile Deeplink Hub
Redirect customers on mobile or desktop to a clean, responsive payment hub:
```
https://qr.yourdomain.com/qr/pay?bin=970436&acc=1234567890&amount=100000&desc=ORDER100
```
When clicked on iOS or Android, it instantly launches the recipient's bank app with account and amount pre-filled!

---

---

## 📦 Framework & Package Ecosystem Integrations

### 🔴 Laravel Framework (`vietqr/core-sdk`)
Supports Laravel 8, 9, 10, 11+ with auto-discovery, configuration publishing, Facades, and Blade directives:

```bash
composer require vietqr/core-sdk
php artisan vendor:publish --tag=vietqr-config
```

```php
use VietQR\Laravel\Facades\VietQR;

// Generate EMVCo QR code string
$qr = VietQR::generate(bank: 'MB', account: '0352350917', amount: 50000, memo: 'DON HANG #123');

// Generate visual QuickLink image URL on private Gateway
$imageUrl = VietQR::quicklink(bank: 'MB', account: '0352350917', amount: 50000, template: 'compact2');

// Generate 44+ mobile banking app deeplinks
$deeplinks = VietQR::deeplink('MB', '0352350917', 50000, 'DON HANG #123')->getAll();
```

In Blade views:
```blade
<img src="@vietqr('MB', '0352350917', 50000, 'INV123')" alt="VietQR Payment" />
```

---

### 🟢 Node.js / Express & Next.js (`@vietqr/core-sdk`)

```bash
npm install @vietqr/core-sdk
```

**Express.js:**
```typescript
import express from 'express';
import { createVietQRExpressHandler } from '@vietqr/core-sdk';

const app = express();
app.use('/api/vietqr', createVietQRExpressHandler({
  defaultBank: '970422',
  defaultAccount: '0352350917',
  gatewayUrl: 'https://qr.yourdomain.com'
}));
```

**Next.js (App Router):**
```typescript
// app/api/vietqr/route.ts
import { createVietQRNextHandler } from '@vietqr/core-sdk';

export const { GET, POST } = createVietQRNextHandler({
  defaultBank: process.env.VIETQR_DEFAULT_BANK || '970422',
  defaultAccount: process.env.VIETQR_DEFAULT_ACCOUNT,
  gatewayUrl: process.env.VIETQR_GATEWAY_URL,
});
```

---

### 🐍 Python Package & CLI (`vietqr-core`)

```bash
pip install vietqr-core
```

**Command Line Interface (CLI):**
```bash
vietqr generate --bank MB --account 0352350917 --amount 50000 --memo "Don hang"
vietqr verify "00020101021238540010A00000072701240006970422..."
vietqr quicklink --bank VCB --account 0011002233 --amount 100000
vietqr banks --query MB
```

**FastAPI Integration:**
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

---

### 🔵 Go (`net/http`, Gin, Fiber)

```go
import "github.com/vietqr/vietqr-go"

// Mount standard HTTP handler
http.Handle("/vietqr/", vietqr.NewHTTPHandler(vietqr.HandlerOptions{
    DefaultBank:    "970422",
    DefaultAccount: "0352350917",
    GatewayURL:     "https://qr.yourdomain.com",
}))
```

---

### 🔷 .NET C# (Dependency Injection & Minimal API)

```csharp
using VietQR.Core;

// Register in ServiceCollection
builder.Services.AddSingleton<IVietQRService>(new VietQRService(new VietQROptions {
    DefaultBank = "970422",
    DefaultAccount = "0352350917",
    GatewayUrl = "https://qr.yourdomain.com"
}));
```

---

## 💻 Multilingual Native SDKs (13 Languages)

### Rust
```rust
use vietqr::{EMVCoBuilder, QuickLink};

let qr = EMVCoBuilder::new("970436", "1234567890")
    .amount(100_000)
    .memo("Order 101")
    .account_name("NGUYEN VAN A")
    .build();

let img_link = QuickLink::new("970436", "1234567890")
    .domain("qr.yourdomain.com")
    .amount(100_000)
    .template("compact2")
    .build();
```

### Go
```go
qr, _ := vietqr.New("970436", "1234567890").
    WithAmount(100000).
    WithMemo("Order 101").
    WithAccountName("NGUYEN VAN A").
    Build()
```

### Node.js / TypeScript
```typescript
import { VietQR, QuickLink } from 'vietqr-core-sdk';

const qr = new VietQR('970436', '1234567890')
    .setAmount(100000)
    .setMemo('Order 101')
    .setAccountName('NGUYEN VAN A')
    .build();
```

### PHP
```php
use VietQR\VietQR;

$qr = (new VietQR('970436', '1234567890'))
    ->setAmount(100000)
    ->setMemo('Order 101')
    ->setAccountName('NGUYEN VAN A')
    ->build();
```

### Python
```python
from vietqr import VietQR

qr = (VietQR("970436", "1234567890")
      .set_amount(100000)
      .set_memo("Order 101")
      .set_account_name("NGUYEN VAN A")
      .build())
```

### .NET C#
```csharp
using VietQR.Core;

var qr = new VietQRBuilder("970436", "1234567890")
    .WithAmount(100000)
    .WithMemo("Order 101")
    .WithAccountName("NGUYEN VAN A")
    .Build();
```

---

## 📚 Complete Documentation

- 📐 **Architecture:** [English](docs/en/architecture.md) | [Tiếng Việt](docs/vi/architecture.md)
- 🚀 **Deployment & Domain Setup:** [English](docs/en/deployment.md) | [Tiếng Việt](docs/vi/deployment.md)
- 📡 **REST API & QuickLink Reference:** [English](docs/en/api-reference.md) | [Tiếng Việt](docs/vi/api-reference.md)
- 📦 **SDK Integration Guides (9 Languages):** [English](docs/en/sdk-guides.md) | [Tiếng Việt](docs/vi/sdk-guides.md)
- 📜 **OpenAPI 3.0 Specification:** [`docs/openapi.yaml`](docs/openapi.yaml)

---

## 🛡️ License

This project is licensed under the [MIT License](LICENSE).
Maintained by the VietQR Core SDK Community.
