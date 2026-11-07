# VietQR Core SDK (PaaS & SaaS) - Chuẩn Quốc Gia NAPAS 247 & EMVCo

[![CI](https://github.com/hitechcloud-vietnam/vietqr-core-sdk/actions/workflows/ci.yml/badge.svg)](https://github.com/hitechcloud-vietnam/vietqr-core-sdk/actions/workflows/ci.yml)
[![Docker](https://github.com/hitechcloud-vietnam/vietqr-core-sdk/actions/workflows/docker-publish.yml/badge.svg)](https://github.com/hitechcloud-vietnam/vietqr-core-sdk/actions/workflows/docker-publish.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Cross-Platform](https://img.shields.io/badge/Platform-Linux%20|%20Windows%20|%20macOS-brightgreen.svg)]()

Bộ giải pháp hạ tầng thanh toán số **VietQR Core SDK** toàn diện, hỗ trợ đa ngôn ngữ, chuẩn hóa theo thông số kỹ thuật **NAPAS 247** và **EMVCo QR Code**. Thiết kế theo kiến trúc **PaaS & SaaS**, hỗ trợ self-host 100% không phụ thuộc dịch vụ bên thứ ba, tự động gắn tên miền riêng và chứng chỉ SSL Let's Encrypt.

---

## 🌟 Tính năng nổi bật

1. **Zero Third-Party Dependency (Không phụ thuộc bên thứ 3):**
   - Toàn bộ logo ngân hàng (hơn 60 ngân hàng Việt Nam), font chữ, tài nguyên đồ họa được tích hợp sẵn tại local máy chủ.
   - Không gọi bất kỳ liên kết ngoài nào như `img.vietqr.io` hay `cdn.vietqr.io`.
2. **Cấu hình Domain Riêng (Custom Domain PaaS/SaaS):**
   - Sinh ảnh VietQR trực tiếp qua đường dẫn: `https://qr.yourdomain.com/image/{bin}-{acc}-{template}.png`.
   - Cung cấp cổng thanh toán trực quan Deeplink Hub: `https://qr.yourdomain.com/qr/pay?...`.
3. **Engine Gateway Siêu Tốc (Rust Axum & Tokio):**
   - Xử lý hàng chục ngàn lượt sinh ảnh và chuỗi TLV mỗi giây.
   - Mức tiêu thụ bộ nhớ RAM < 50MB.
4. **Bộ Thư Viện SDK Hỗ Trợ 13 Ngôn Ngữ:**
   - **Rust**, **Go**, **Node.js/TypeScript**, **PHP**, **Java**, **Python**, **.NET C#**, **C (C99)**, **C++ (C++17)**, **Dart/Flutter**, **Kotlin (Android)**, **Swift (iOS/macOS)**, **Ruby**.
5. **Hỗ Trợ Toàn Diện Các Chuẩn QR Thanh Toán (Multi-QR):**
   - **VietQR (NAPAS 247)**: Chuyển khoản nhanh liên ngân hàng định danh theo số tài khoản hoặc số thẻ.
   - **VNPay-QR**: Tiêu chuẩn VNPay Merchant QR (Tag 26 AID A000000775).
   - **MoMo QR**: Tích hợp MoMo P2P chuyển tiền / thanh toán ví.
   - **ZaloPay QR**: Thanh toán liên kết ví ZaloPay và VietQR.
   - **ShopeePay (AirPay) & EVN QR**: Thanh toán ví điện tử ShopeePay và hóa đơn điện EVN.
6. **Hỗ trợ Đa Kiến Trúc & Đa Hệ Điều Hành:**
   - Windows (x86, x64, ARM64)
   - Linux (x86 32-bit, x86_64, ARMv7, ARM64)
   - macOS (Intel x86_64 & Apple Silicon M1/M2/M3)
   - Tất cả bản build nhị phân cross-platform đều được biên dịch tự động qua **GitHub Actions CI/CD** (không tốn tài nguyên build tại local).
7. **Mẫu Giao Diện VietQR Đa Dạng (Templates):**
   - `compact`: Nhỏ gọn, hiển thị số tiền và logo.
   - `compact2`: Đầy đủ thông tin người thụ hưởng, số tiền, nội dung và dải nhận diện NAPAS / VietQR.
   - `qr_only`: Mã QR chuẩn có logo ngân hàng ở giữa.
   - `standee`: Standee dọc để bàn cho quầy thu ngân.
   - `sepay`: Phong cách fintech hiện đại.
8. **Deeplink Tự Động Kích Hoạt 44+ App Ngân Hàng & Ví Điện Tử:**
   - Tự động mở ứng dụng ngân hàng tương ứng trên iOS & Android với số tài khoản và số tiền điền sẵn.

---

## 📁 Cấu trúc Thư mục Dự án

```
vietqr-core-sdk/
├── assets/                       # Tài nguyên local (Zero 3rd-party)
│   ├── banks/                    # 62+ Logo ngân hàng định dạng PNG chất lượng cao
│   ├── brand/                    # Logo VietQR, NAPAS, PTN
│   └── fonts/                    # Font Roboto-Bold hỗ trợ tiếng Việt
├── data/
│   ├── banks.json                # Danh mục ngân hàng chuẩn NAPAS
│   └── deeplinks.json            # Cấu hình 44+ URL Scheme ứng dụng ngân hàng & ví
├── sdks/                         # Bộ thư viện 13 ngôn ngữ lập trình
│   ├── c/                        # C99 SDK (CMake, Shared/Static Library)
│   ├── cpp/                      # C++17 Header-only & Fluent API SDK
│   ├── rust/                     # Rust SDK (Cargo crate)
│   ├── golang/                   # Go SDK (go.mod)
│   ├── nodejs/                   # Node.js & TypeScript SDK (npm package)
│   ├── php/                      # PHP 7.4/8+ SDK (Composer package)
│   ├── java/                     # Java 11+ SDK (Maven package)
│   ├── python/                   # Python 3.8+ SDK (pip/PyPI)
│   ├── dotnet/                   # .NET Standard 2.0 / .NET 8 / .NET 9
│   ├── dart/                     # Dart & Flutter SDK
│   ├── kotlin/                   # Kotlin & Android SDK
│   ├── swift/                    # Swift & iOS SDK
│   └── ruby/                     # Ruby gem
│   └── dotnet/                   # .NET Standard 2.0 / .NET 8 SDK
├── server/                       # Rust Axum Gateway Engine (PaaS / SaaS)
│   ├── Cargo.toml
│   └── src/
│       ├── main.rs               # Điểm khởi chạy Gateway
│       ├── config.rs             # Cấu hình Domain, Port, Scheme, API Key
│       ├── emvco.rs              # Engine sinh và giải mã EMVCo TLV + CRC16
│       ├── canvas.rs             # Render ảnh VietQR các mẫu compact, standee...
│       ├── banks.rs              # Registry ngân hàng nội bộ
│       ├── deeplink.rs           # Registry Deeplink App Scheme
│       ├── pay_hub.rs            # Web Pay Hub giao diện mobile
│       ├── routes.rs             # Router API & Link handler
│       └── ui/                   # Web Studio & Pay Hub HTML templates
├── deploy/                       # Môi trường triển khai Production
│   ├── docker/                   # Dockerfile multi-arch & Docker Compose
│   ├── linux/                    # Script cài đặt tự động & Systemd Service
│   └── reverse-proxy/            # File cấu hình mẫu Caddy & Nginx
├── docs/                         # Tài liệu chi tiết song ngữ Anh - Việt
│   ├── vi/                       # Tài liệu Tiếng Việt (Kiến trúc, Cài đặt, API, SDK)
│   ├── en/                       # Tài liệu Tiếng Anh
│   └── openapi.yaml              # Đặc tả chuẩn OpenAPI 3.0.3
└── .github/workflows/            # GitHub Actions CI/CD matrix tự động hóa
    ├── ci.yml                    # Test tự động 9 ngôn ngữ SDK
    ├── release-artifacts.yml     # Cross-build binary cho 10 nền tảng OS/CPU
    └── docker-publish.yml        # Build & Push Docker image multi-arch lên GHCR
```

---

## 🚀 Hướng dẫn Triển khai Nhanh (SaaS Production)

### 1. Chạy với Docker Compose & Tự động cấp SSL (Let's Encrypt)

```bash
cd deploy/docker
cp .env.example .env

# Sửa domain của bạn
sed -i 's/qr.yourdomain.com/tenmien-cua-ban.com/g' .env

# Khởi chạy cụm dịch vụ
docker-compose -f docker-compose.prod.yml up -d
```

### 2. Cài đặt trực tiếp lên máy chủ Linux (Systemd)

```bash
sudo bash deploy/linux/install.sh --domain tenmien-cua-ban.com --scheme https
```

---

## 🛠️ Ví dụ Sử dụng QuickLink & Deeplink

### Sinh ảnh mã QR trực tiếp qua URL:
```html
<img src="https://qr.yourdomain.com/image/970436-1234567890-compact2.png?amount=100000&addInfo=DH12345" alt="VietQR" />
```

### Trang Web Pay Hub (Tự động mở App ngân hàng trên điện thoại):
```
https://qr.yourdomain.com/qr/pay?bin=970436&acc=1234567890&amount=100000&desc=DH12345
```

---

## 📖 Tài Liệu Tham Khảo

- [Kiến trúc hệ thống PaaS/SaaS](docs/vi/architecture.md)
- [Hướng dẫn cài đặt Linux & Cấu hình Tên Miền](docs/vi/deployment.md)
- [Đặc tả API & QuickLink Reference](docs/vi/api-reference.md)
- [Hướng dẫn tích hợp SDK 9 Ngôn Ngữ](docs/vi/sdk-guides.md)
- [Đặc tả OpenAPI 3.0](docs/openapi.yaml)

---

## 📄 Bản quyền & Giấy phép

Phát hành theo giấy phép [MIT License](LICENSE).
Bản quyền thuộc về cộng đồng phát triển VietQR Core SDK.
