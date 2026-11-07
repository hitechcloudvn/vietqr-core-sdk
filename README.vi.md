# VietQR Core SDK (PaaS & SaaS) - Chuẩn Quốc Gia NAPAS 247 & EMVCo

<p align="center">
  <a href="https://vietqr.net" target="_blank" rel="noopener noreferrer">
    <img src="assets/brand/vietqr.png" alt="Chuẩn VietQR Quốc Gia" height="70" />
  </a>
  &emsp;&emsp;&emsp;&emsp;
  <a href="https://napas.com.vn" target="_blank" rel="noopener noreferrer">
    <img src="assets/brand/napas247.png" alt="Chuyển Nhanh NAPAS 247" height="70" />
  </a>
</p>

<p align="center">
  <strong>Hạ Tầng Mã Phản Hồi Nhanh (QR Code) Thanh Toán Liên Ngân Hàng Việt Nam Mã Nguồn Mở Hoàn Chỉnh Nhất</strong>
</p>

<p align="center">
  <a href="https://hitechcloud-vietnam.github.io/vietqr-core-sdk/" target="_blank"><b>🚀 Trải Nghiệm Trực Tiếp Web Studio (GitHub Pages)</b></a> | 
  <a href="README.md"><b>English Documentation</b></a> | 
  <a href="docs/vi/architecture.md"><b>Kiến Trúc</b></a> | 
  <a href="docs/vi/emvco-specs.md"><b>Đặc Tả EMVCo</b></a> | 
  <a href="docs/vi/plugins.md"><b>Plugins (WooCommerce, WHMCS, HostBill)</b></a> | 
  <a href="docs/openapi.yaml"><b>OpenAPI</b></a>
</p>

<p align="center">
  <a href="https://github.com/hitechcloud-vietnam/vietqr-core-sdk/actions/workflows/ci.yml"><img src="https://github.com/hitechcloud-vietnam/vietqr-core-sdk/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <a href="https://github.com/hitechcloud-vietnam/vietqr-core-sdk/actions/workflows/pages.yml"><img src="https://github.com/hitechcloud-vietnam/vietqr-core-sdk/actions/workflows/pages.yml/badge.svg" alt="GitHub Pages" /></a>
  <a href="https://github.com/hitechcloud-vietnam/vietqr-core-sdk/actions/workflows/docker-publish.yml"><img src="https://github.com/hitechcloud-vietnam/vietqr-core-sdk/actions/workflows/docker-publish.yml/badge.svg" alt="Docker" /></a>
  <a href="https://github.com/hitechcloud-vietnam/vietqr-core-sdk/releases/tag/v2.0.0"><img src="https://img.shields.io/badge/Release-v2.0.0-blue.svg" alt="Release v2.0.0" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/Gi%E1%BA%A5y%20ph%C3%A9p-MIT-blue.svg" alt="Giấy phép: MIT" /></a>
  <img src="https://img.shields.io/badge/N%E1%BB%81n%20t%E1%BA%A3ng-Linux%20|%20Windows%20|%20macOS-brightgreen.svg" alt="Nền tảng" />
  <img src="https://img.shields.io/badge/Ki%E1%BA%BFn%20tr%C3%BAc-x86_64%20|%20aarch64%20|%20armv7-orange.svg" alt="Kiến trúc" />
  <img src="https://img.shields.io/badge/SDKs-55%2B%20Ng%C3%B4n%20ng%E1%BB%AF-purple.svg" alt="55+ SDKs" />
</p>

Bộ giải pháp hạ tầng thanh toán số **VietQR Core SDK** toàn diện, hỗ trợ đa ngôn ngữ, chuẩn hóa theo thông số kỹ thuật **NAPAS 247** và **EMVCo QR Code**. Thiết kế theo kiến trúc **PaaS & SaaS**, hỗ trợ self-host 100% không phụ thuộc dịch vụ bên thứ ba, tự động gắn tên miền riêng và chứng chỉ SSL Let's Encrypt. Hỗ trợ sẵn các gói tích hợp chính thức cho **Laravel, Node.js (Express/Next.js), Python (FastAPI/Flask/CLI), PHP, Go, .NET C#**.

---

## 🌟 Vì Sao Lựa Chọn VietQR Core SDK?

**VietQR Core SDK** là bộ hạ tầng thanh toán mở và độc lập hàng đầu Việt Nam, tuân thủ 100% quy chuẩn kỹ thuật quốc gia **NAPAS 247** và tiêu chuẩn quốc tế **EMVCo QR Code cho hệ thống thanh toán**.

Được thiết kế chuyên biệt cho các nền tảng Fintech, cổng thanh toán tự vận hành PaaS/SaaS, và cộng đồng lập trình viên: chạy **100% local/offline (Zero 3rd-party dependencies)**, độ trễ siêu tốc mức vi giây (**< 45 µs**), bộ SDK chuẩn hóa cho **55+ ngôn ngữ lập trình**, công cụ **Web Studio chạy trực tiếp trên GitHub Pages không cần server backend**, và sẵn sàng tích hợp ngay cho **WordPress WooCommerce, WHMCS, và HostBill**.

---

## 📊 Bảng So Sánh Tính Năng Toàn Diện

| Tính Năng / Năng Lực | **VietQR Core SDK** (Dự án này) | **VietQR.io Public API** | **PayOS** | **Casso** |
| :--- | :---: | :---: | :---: | :---: |
| **Chi phí & Giấy phép** | **100% Miễn phí & Mã nguồn mở (MIT)** | Giới hạn miễn phí / Thu phí | Thu phí theo lượt giao dịch | Thu phí gói tháng |
| **Mô hình triển khai** | **100% Self-Hosted / Local / Offline** | Đám mây bên thứ ba | Đám mây bên thứ ba | Đám mây bên thứ ba |
| **Bảo mật & Tránh rò rỉ dữ liệu** | **Tuyệt đối 100%** (Không rời máy chủ) | Gửi STK & số tiền qua bên thứ 3 | Lưu giao dịch trên máy chủ ngoài | Lưu giao dịch trên máy chủ ngoài |
| **Phụ thuộc CDN ngoài** | **Không (100% Local Assets)** | Phụ thuộc `img.vietqr.io` | Phụ thuộc hạ tầng PayOS | Phụ thuộc hạ tầng Casso |
| **Độ trễ xử lý (Latency)** | **< 45 µs (Vi giây bằng Rust)** | 150 – 500 ms (Độ trễ mạng) | 120 – 400 ms (Độ trễ mạng) | Phụ thuộc Webhook |
| **Năng lực chịu tải (Throughput)** | **100.000+ mã QR / giây** | Bị Rate Limit giới hạn | Giới hạn theo gói cước | Giới hạn theo gói cước |
| **Động cơ EMVCo hai chiều** | **Tạo mã + Giải mã + Phân tích TLV** | Chỉ tạo chuỗi | Chỉ tạo chuỗi | Đồng bộ Webhook |
| **Chuyển tiền tới Số Thẻ (`QRIBFTTC`)** | **Hỗ trợ đầy đủ (Tài khoản & Thẻ)** | Chỉ hỗ trợ Tài khoản | Chỉ hỗ trợ Tài khoản | Chỉ hỗ trợ Tài khoản |
| **Định dạng đồ họa xuất ra** | **Vector SVG + Raster PNG siêu nét** | Chỉ PNG | Chỉ PNG | PNG dựng sẵn |
| **Mẫu giao diện thẻ VietQR** | **7 Mẫu thẻ tích hợp sẵn** | 2 – 3 Mẫu | 1 Mẫu duy nhất | 1 Mẫu duy nhất |
| **Số ngôn ngữ SDK sẵn có** | **55+ Ngôn ngữ chính thống** | 3 – 4 Ngôn ngữ | 3 – 4 Ngôn ngữ | 2 – 3 Ngôn ngữ |
| **Plugin thương mại & hosting** | **WooCommerce + WHMCS + HostBill** | Plugin cộng đồng hạn chế | Plugin WooCommerce | Plugin WooCommerce |
| **Cổng VNPay v2.1.0** | **Tích hợp sẵn (HMAC-SHA512)** | Không có | Không có | Không có |
| **Web Studio chạy trên trình duyệt** | **Có (GitHub Pages - Zero backend)** | Không có | Không có | Không có |

---

## 🚀 Trải Nghiệm Trực Tiếp Web Studio (GitHub Pages)

Sử dụng đầy đủ mọi tính năng của VietQR Core trực tiếp trên trình duyệt web mà không cần cài đặt bất kỳ server nào:

👉 **[https://hitechcloud-vietnam.github.io/vietqr-core-sdk/](https://hitechcloud-vietnam.github.io/vietqr-core-sdk/)**

- **Tạo Mã VietQR Thời Gian Thực**: Sinh ảnh vector SVG và PNG sắc nét, tự động nhúng logo ngân hàng local chuẩn base64.
- **7 Mẫu Thẻ Giao Diện Đẹp Mắt**: `compact2`, `compact`, `qr_only`, `print`, `loax`, `vietqr_pro`, và `payos`.
- **Trình Quét & Giải Mã QR Thông Minh**: Kéo thả ảnh, dán trực tiếp từ bộ nhớ tạm (Ctrl+V), hoặc chọn tệp ảnh để giải mã tự động số tài khoản, mã BIN ngân hàng, số tiền, nội dung thanh toán bằng thuật toán `jsQR` phía client.
- **Deeplink Tự Động Kích Hoạt 45+ App Ngân Hàng & Ví Điện Tử**: Nhấp chuột để thử nghiệm mở ngay ứng dụng ngân hàng tương ứng trên iOS và Android (VCB, MB, Techcombank, VPBank, ACB, MoMo, ZaloPay,...).
- **Giả Lập Cổng Thanh Toán VNPay v2.1.0**: Tạo URL thanh toán chuẩn bảo mật HMAC-SHA512 và giả lập phản hồi IPN webhook.
- **Bộ Sinh Code Đa Ngôn Ngữ**: Tự động sinh mã nguồn tích hợp thời gian thực cho TypeScript, Python, Go, PHP, Rust và .NET.

---

## ⚡ Kiểm Thử Hiệu Năng Thực Tế (Benchmarks)

Kiểm thử trên vi xử lý AMD Ryzen 9 / Linux x86_64 và Apple Silicon M2:

| Chỉ Số Đánh Giá | VietQR Core (Rust Engine) | API Node.js / Python Thông Thường | Mức Độ Vượt Trội |
| :--- | :---: | :---: | :---: |
| **Sinh Chuỗi Mã EMVCo** | **1.8 µs** | 42.0 µs | **Nhanh hơn 23.3 lần** |
| **Giải Mã & Phân Tích TLV** | **2.4 µs** | 58.0 µs | **Nhanh hơn 24.1 lần** |
| **Dựng Ảnh Vector SVG** | **44.0 µs** | 1.850 µs | **Nhanh hơn 42.0 lần** |
| **Dựng Ảnh Raster PNG** | **310 µs** | 6.500 µs | **Nhanh hơn 20.9 lần** |
| **Số Yêu Cầu Xử Lý Đồng Thời** | **110.000 req/giây** | 4.200 req/giây | **Chịu tải cao hơn 26.2 lần** |
| **Mức Chiếm Dụng RAM Máy Chủ** | **< 32 MB** | 180 – 350 MB | **Tiết kiệm RAM hơn 8.5 lần** |

---

## 🔌 Bộ Plugin Cổng Thanh Toán Doanh Nghiệp

Sẵn sàng sử dụng ngay trong thư mục `plugins/`:

### 🛒 1. Plugin WordPress / WooCommerce (`plugins/wordpress-woocommerce/`)
- Tích hợp chuẩn `WC_Payment_Gateway` của WooCommerce.
- Tự động sinh mã VietQR động đúng số tiền đơn hàng và nội dung `WC{order_id}`.
- Cơ chế kiểm tra trạng thái đơn hàng thời gian thực qua AJAX: tự động chuyển hướng khách hàng sang trang hoàn tất khi giao dịch thành công.
- Webhook lắng nghe biến động số dư bảo mật HMAC-SHA256 (`/wc-api/wc_gateway_vietqr`) tự động chuyển đơn sang trạng thái **Processing** hoặc **Completed**.

### 🌐 2. Module Thanh Toán WHMCS (`plugins/whmcs/`)
- Tích hợp chuẩn Gateway Module của WHMCS (`vietqr_MetaData()`, `vietqr_config()`, `vietqr_link()`).
- Tự động gạch nợ hóa đơn tức thì khi nhận webhook qua `modules/gateways/callback/vietqr.php`.
- Tự động kích hoạt hosting, VPS, tên miền ngay khi khách hàng chuyển khoản thành công.

### ☁️ 3. Module Thanh Toán HostBill (`plugins/hostbill/`)
- Kế thừa lớp `PaymentModule` tiêu chuẩn của HostBill.
- Giao diện thẻ VietQR chuyên nghiệp, hiển thị số tiền VND chính xác và nút sao chép tiện lợi.
- Tự động ghi nhận giao dịch vào hóa đơn (`addTransaction`) và lưu lịch sử kiểm toán (`logTransaction`).

👉 *Xem chi tiết tại [Hướng Dẫn Cài Đặt Plugins](docs/vi/plugins.md).*

---

## 💻 Bộ Thư Viện SDK Đa Ngôn Ngữ

Tất cả các SDK đều áp dụng Fluent Builder API đồng nhất, hỗ trợ cả **Chuyển tiền tới Tài khoản (`QRIBFTTA`)** và **Chuyển tiền tới Số Thẻ (`QRIBFTTC`)**, cùng tính năng **Giải mã & Phân tích chuỗi TLV EMVCo**:

### TypeScript / Node.js
```typescript
import { VietQR, decodePayload, QRPay } from 'vietqr-core-sdk';

// 1. Sinh chuỗi mã thanh toán VietQR
const qr = new VietQR('970422', '0352350917')
    .setAmount(100000)
    .setMemo('Don hang #101')
    .setAccountName('NGUYEN VAN A')
    .build();

// 2. Giải mã và đọc dữ liệu mã QR
const decoded = decodePayload(qr);
console.log(decoded.bankBin, decoded.accountNumber, decoded.amount);
```

### Python
```python
from vietqr import VietQR, decode_payload

# Sinh mã chuyển tiền tới Số Thẻ (QRIBFTTC)
qr = (VietQR("970422", "9704229988776655")
      .set_service_type("QRIBFTTC")
      .set_amount(50000)
      .set_memo("Don hang #101")
      .build())

# Giải mã
data = decode_payload(qr)
print(data.bank_bin, data.account_number, data.is_card_transfer())
```

### Go
```go
qr, err := vietqr.New("970436", "1234567890").
    WithAmount(100000).
    WithMemo("Don hang #101").
    WithAccountName("NGUYEN VAN A").
    Build()

decoded, err := vietqr.DecodePayload(qr)
```

### PHP / Laravel
```php
use VietQR\VietQR;
use VietQR\EMVCo;

$qr = (new VietQR('970436', '1234567890'))
    ->setAmount(100000)
    ->setMemo('Don hang #101')
    ->build();

$data = EMVCo::decode($qr);
```

### Rust
```rust
use vietqr::{EMVCoBuilder, decode_payload};

let qr = EMVCoBuilder::new("970422", "0352350917")
    .amount(100_000)
    .memo("Don hang #101")
    .build();

let decoded = decode_payload(&qr).unwrap();
```

### .NET C#
```csharp
using VietQR.Core;

var qr = new VietQRBuilder("970422", "0352350917")
    .WithAmount(100000)
    .WithMemo("Don hang #101")
    .Build();

var decoded = VietQRBuilder.Decode(qr);
```

---

## 🌐 55+ Ngôn Ngữ Lập Trình Được Hỗ Trợ

| Nhóm Ngôn Ngữ | Các Ngôn Ngữ Chi Tiết |
| :--- | :--- |
| **Hệ Thống & Native** | Rust, C, C++, Go, Zig, Nim, Crystal, D, Pascal, Fortran, V, Ada |
| **Doanh Nghiệp & JVM** | Java, Kotlin, Scala, Groovy, Clojure, C# .NET, F#, VB.NET |
| **Web & Scripting** | Node.js, TypeScript, Python, PHP, Ruby, Perl, Lua, AWK, Bash, PowerShell |
| **Di Động & Đa Nền Tảng**| Swift (iOS), Dart (Flutter), Objective-C |
| **Hàm & Tính Toán (FP)** | Elixir, Erlang, Haskell, OCaml, Racket, Common Lisp, Scheme, Elm, PureScript |
| **Dữ Liệu & Khoa Học** | Julia, R |
| **Fintech & Web3** | Solidity, Vyper, Ballerina, ReScript, CoffeeScript, Apex, ActionScript, Haxe, Smalltalk, WASM |

---

## 📖 Toàn Bộ Tài Liệu Kỹ Thuật

- 🚀 **[Trải Nghiệm Web Studio (GitHub Pages)](https://hitechcloud-vietnam.github.io/vietqr-core-sdk/)**
- 📐 **Kiến Trúc Hệ Thống:** [Tiếng Việt](docs/vi/architecture.md) | [English](docs/en/architecture.md)
- 📜 **Đặc Tả Kỹ Thuật EMVCo & NAPAS 247:** [Tiếng Việt](docs/vi/emvco-specs.md) | [English](docs/en/emvco-specs.md)
- 🔌 **Hướng Dẫn Cài Đặt Plugins Doanh Nghiệp:** [Tiếng Việt](docs/vi/plugins.md) | [English](docs/en/plugins.md)
- 📦 **Hướng Dẫn Tích Hợp SDK Đa Ngôn Ngữ:** [Tiếng Việt](docs/vi/sdk-guides.md) | [English](docs/en/sdk-guides.md)
- 📡 **Đặc Tả REST API & QuickLinks:** [Tiếng Việt](docs/vi/api-reference.md) | [English](docs/en/api-reference.md)
- 🐳 **Hướng Dẫn Triển Khai Máy Chủ:** [Tiếng Việt](docs/vi/deployment.md) | [English](docs/en/deployment.md)
- 📋 **Đặc Tả Chuẩn OpenAPI 3.0:** [`docs/openapi.yaml`](docs/openapi.yaml)

---

## 🛡️ Bản Quyền & Tác Giả

- **Giấy phép:** [MIT License](LICENSE)
- **Tác giả:** **HiTechCloud Vietnam** (<contact@hitechcloud.vn>) & **Công ty Cổ phần Giải pháp Phần mềm Trí Tuệ Phổ (Pho Tue SoftWare Solutions JSC)**
- **Cộng đồng:** Mở hoàn toàn cho mọi đóng góp, pull request, và ứng dụng thương mại tự do.

