# Nhật ký thay đổi

> [English](CHANGELOG.md) | **Tiếng Việt**

---

Mọi thay đổi đáng chú ý của VietQR Core SDK được ghi lại tại đây.
Định dạng dựa trên [Keep a Changelog](https://keepachangelog.com/vi-VN/1.1.0/),
và dự án tuân thủ [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-11-16

### Thêm

- Bộ VietQR Core SDK với hơn 55 ngôn ngữ trong `sdks/` (Python, Node.js/TypeScript, PHP, Go, Rust, C/C++, .NET/F#/VB.NET, Java, Kotlin, Dart, Ruby, Swift và nhiều hơn nữa), mỗi SDK đều có test riêng.
- Dịch vụ gateway bằng Rust (`server/`) — gateway quicklink & deeplink PaaS/SaaS kèm bản build phát hành đa nền tảng.
- Bộ dựng và kiểm định payload EMVCo QR / NAPAS 247 VietQR, hỗ trợ multi-QR và chuyển khoản thẻ QRIBFTTC.
- Deeplink mobile banking cho 44 ngân hàng Việt Nam.
- Engine QR vector SVG với 7 mẫu template và Web Studio (quét QR & tra cứu mã ngân hàng) chạy trên GitHub Pages.
- Hỗ trợ ký thanh toán VNPay 2.1.0 HMAC-SHA512.
- Plugin doanh nghiệp: WooCommerce/WordPress, WHMCS, HostBill và tích hợp Laravel/framework.
- Tài liệu song ngữ (`docs/en` + `docs/vi`): tham chiếu API, kiến trúc, triển khai, đặc tả EMVCo, plugin và hướng dẫn SDK.
- GitHub Actions CI/CD: ma trận test đa ngôn ngữ, build phát hành gateway đa nền tảng khi có tag `v*`, xuất bản Docker image và triển khai GitHub Pages.

### Đã sửa

- Đại tu trình mở deeplink mobile banking và giao diện light mode chính thức.
- Lỗi build CI: cập nhật macOS runner và xử lý tag `workflow_dispatch` trong các bản build phát hành.

### Đã đổi

- Giao diện đồng bộ theo HiTechCloud Developers Portal và chuẩn QR origin.
- Manifest của các gói SDK chuẩn hoá theo tổ chức `hitechcloudvn`.

[1.0.0]: https://github.com/hitechcloudvn/vietqr-core-sdk/releases/tag/v1.0.0
