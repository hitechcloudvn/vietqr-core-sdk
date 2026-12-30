<p align="center"><img src="presentation/images/banner-vi.png" alt="VietQR Core SDK: Tạo và đọc mã chuyển khoản VietQR trên máy chủ của bạn, có thư viện, gateway và plugin"></p>

# VietQR Core SDK

[English](README.md) · **Tiếng Việt**

Bộ công cụ mã nguồn mở cho VietQR, định dạng mã QR chuyển khoản NAPAS 247 theo chuẩn EMVCo QR. Bộ này gồm thư viện cho các ngôn ngữ phổ biến, một gateway viết bằng Rust để vẽ ảnh QR và plugin thanh toán cho WooCommerce, WHMCS, HostBill. Mã được tạo ngay phía bạn nên số tài khoản và số tiền không gửi sang dịch vụ QR nào. Phù hợp khi cần in mã thanh toán lên hoá đơn hoặc trang thanh toán; bộ công cụ không xác nhận tiền đã về.

**Showcase**: [tính năng, luồng xử lý, thành phần](presentation/SHOWCASE.vi.md) · **Bài giới thiệu**: [PowerPoint](presentation/vietqr-core-sdk-vi.pptx), [PDF](presentation/vietqr-core-sdk-vi.pdf)

<p align="center"><img src="presentation/images/features-vi.png" alt="Bộ công cụ có gì: Tạo mã; Đọc mã; Gateway; Dữ liệu ngân hàng; Liên kết ứng dụng; Plugin"></p>

<p align="center">
<img src="presentation/images/shot-templates.png" width="49%" alt="Bảy mẫu SVG của gateway, tài khoản mẫu">
<img src="presentation/images/shot-studio.png" width="49%" alt="Trang studio do gateway cung cấp">
</p>

## Cách hoạt động

<p align="center"><img src="presentation/images/flow-vi.png" alt="Đơn hàng → Chuỗi mã → Ảnh → Chuyển khoản → Đối soát"></p>

## Thư viện

[![CI](https://github.com/hitechcloudvn/vietqr-core-sdk/actions/workflows/ci.yml/badge.svg)](https://github.com/hitechcloudvn/vietqr-core-sdk/actions/workflows/ci.yml)
[![Docker](https://github.com/hitechcloudvn/vietqr-core-sdk/actions/workflows/docker-publish.yml/badge.svg)](https://github.com/hitechcloudvn/vietqr-core-sdk/actions/workflows/docker-publish.yml)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Các gói chưa có trên npm, PyPI, Packagist hay crates.io. Tên `vietqr` trên PyPI thuộc về một dự án khác, vì vậy hãy cài từ kho mã này.

| Ngôn ngữ | Thư mục | Cách cài |
|---|---|---|
| Python | [`sdks/python`](sdks/python) | `pip install ./sdks/python` |
| Node.js, TypeScript | [`sdks/nodejs`](sdks/nodejs) | `cd sdks/nodejs && npm install && npm run build`, rồi `npm install <đường dẫn>` trong dự án |
| PHP, Laravel | [`sdks/php`](sdks/php) | Khai báo path repository trong Composer, gói `vietqr/core-sdk` |
| Go | [`sdks/golang`](sdks/golang) | Dùng `replace` trỏ tới bản clone, hoặc `go get` theo commit |
| Rust | [`sdks/rust`](sdks/rust) | `vietqr = { path = "…/sdks/rust" }` (crate đọc thư mục `data/` của kho) |
| .NET | [`sdks/dotnet`](sdks/dotnet) | Tham chiếu dự án `VietQR.Core` |
| C, C++, Dart, Ruby, Kotlin, Swift | [`sdks/`](sdks) | Build từ thư mục của ngôn ngữ |

Mười hai thư viện này có kiểm thử chạy trong CI. [`sdks/java`](sdks/java) có kiểm thử nhưng chưa có job CI. Các thư mục còn lại là đoạn mẫu ngắn để tạo chuỗi mã, chưa có kiểm thử; hãy kiểm kết quả trước khi dùng.

## Tạo và đọc mã

Python:

```python
from vietqr import VietQR

qr = (VietQR("970436", "1234567890")      # BIN hoặc mã ngân hàng, số tài khoản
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

Muốn chuyển tới số thẻ, đặt loại dịch vụ là `QRIBFTTC`. Thư viện bỏ dấu tiếng Việt và giới hạn độ dài nội dung vì ngân hàng không nhận mọi ký tự.

## Gateway

`vietqr-gateway` là máy chủ HTTP viết bằng Rust: vẽ ảnh QR, liệt kê ngân hàng, đọc mã và có trang studio để nhân viên tự tạo mã.

```bash
cd server
cargo run --release        # http://localhost:8080
```

Tệp chạy dựng sẵn cho Linux, macOS và Windows nằm trong [trang phát hành](https://github.com/hitechcloudvn/vietqr-core-sdk/releases), kèm `SHA256SUMS.txt`.

Chèn ảnh vào trang web hoặc email:

```html
<img src="https://qr.example.com/image/970436-1234567890-compact2.svg?amount=100000&addInfo=ORDER101&accountName=NGUYEN+VAN+A" alt="VietQR">
```

| Route | Công dụng |
|---|---|
| `GET /image/{ngân hàng}-{tài khoản}-{mẫu}.svg` hoặc `.png` | Ảnh QR |
| `GET` hoặc `POST /api/v1/generate` | Chuỗi mã, liên kết ảnh và liên kết ứng dụng dạng JSON |
| `GET` hoặc `POST /api/v1/decode` | Các trường trong một chuỗi mã |
| `GET /api/v1/banks`, `/api/v1/banks/search?q=` | Danh sách ngân hàng |
| `GET /api/v1/deeplinks`, `/pay` | Liên kết ứng dụng và trang mở ứng dụng ngân hàng |
| `GET /studio` | Trang studio |
| `GET /health`, `/metrics` | Giám sát |

Các mẫu: `compact2` (mặc định), `compact`, `qr_only`, `print`, `loax`, `vietqr_pro`, `payos`. Nên dùng SVG, hoặc mẫu `print` nếu cần PNG: ở v1.0.0, PNG của các mẫu còn lại bị sai màu. Mã có màu trắng, màu nền tuỳ trình xem ảnh, nên máy quét không hỗ trợ mã đảo màu sẽ không đọc được.

| Biến | Ý nghĩa |
|---|---|
| `PORT` | Cổng, mặc định `8080` |
| `DOMAIN`, `SCHEME` | Địa chỉ công khai dùng trong liên kết |
| `REDIRECT_RASTER_TO_SVG` | Chuyển yêu cầu PNG sang SVG |

Gateway dành cho mạng nội bộ. Hãy đặt sau reverse proxy và kiểm soát truy cập tại đó, không mở cổng của gateway ra Internet.

## Triển khai

Docker Compose kèm Caddy, Caddy tự xin chứng chỉ:

```bash
cd deploy/docker
cp .env.example .env       # đặt DOMAIN và ACME_EMAIL
docker compose -f docker-compose.prod.yml up -d --build
```

Dịch vụ Linux: build gateway trước rồi chạy trình cài đặt bằng quyền root. Script chép `server/target/release/vietqr-gateway` và tạo `vietqr.service`.

```bash
(cd server && cargo build --release)
sudo bash deploy/linux/install.sh --domain qr.example.com
```

Nếu không có bản build trên máy, script sẽ thử tải tệp chạy, mà địa chỉ ghi trong script không trỏ tới tổ chức này. Vì vậy hãy build trước, hoặc đặt tệp chạy lấy từ trang phát hành của chúng tôi cạnh script. Xem thêm [hướng dẫn triển khai](docs/vi/deployment.md).

## Plugin

| Nền tảng | Thư mục | Ghi chú |
|---|---|---|
| WordPress, WooCommerce | [`plugins/wordpress-woocommerce`](plugins/wordpress-woocommerce/README.md) | Hiện mã ở bước thanh toán và chờ trạng thái đơn |
| WHMCS | [`plugins/whmcs`](plugins/whmcs/README.md) | Module cổng thanh toán kèm callback |
| HostBill | [`plugins/hostbill`](plugins/hostbill/README.md) | Module thanh toán kèm callback |

Plugin ghi nhận hoá đơn đã trả khi có webhook đúng nội dung và số tiền. Webhook phải đến từ một dịch vụ theo dõi tài khoản ngân hàng của bạn. **Luôn đặt webhook secret:** nếu bỏ trống, callback chấp nhận mọi yêu cầu.

## Tài liệu

- [Kiến trúc](docs/vi/architecture.md)
- [Định dạng EMVCo và NAPAS 247](docs/vi/emvco-specs.md)
- [Thư viện](docs/vi/sdk-guides.md)
- [HTTP API](docs/vi/api-reference.md) và [OpenAPI](docs/openapi.yaml)
- [Plugin](docs/vi/plugins.md)
- [Nhật ký thay đổi](CHANGELOG.vi.md)

`docs/index.html` là trang studio chạy ngay trong trình duyệt, không cần gateway. Mở qua một máy chủ web trên máy, ví dụ `python3 -m http.server -d docs`.

## Nhãn hiệu

VietQR và NAPAS 247 là tên và logo của chủ sở hữu tương ứng; xem [vietqr.net](https://vietqr.net) và [napas.com.vn](https://napas.com.vn). Logo ngân hàng và ví thuộc về ngân hàng, ví đó. Dự án này không phải sản phẩm của NAPAS.

## Giấy phép

MIT, xem [LICENSE](LICENSE). Bản quyền (c) 2026 VietQR Core SDK Contributors. HiTechCloud Vietnam và Công ty Cổ phần Giải pháp Công nghệ và Phần mềm Phổ Tuệ (Pho Tue SoftWare Solutions JSC) duy trì.

## Tài liệu dự án

[Giấy phép](LICENSE) · [Chính sách bảo mật](SECURITY.md) · [Đóng góp](CONTRIBUTING.md) · [Quy tắc ứng xử](CODE_OF_CONDUCT.md) · [Hỗ trợ](SUPPORT.md) · [Nhật ký thay đổi](CHANGELOG.vi.md)
