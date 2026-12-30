<p align="center"><img src="images/banner-vi.png" alt="VietQR Core SDK"></p>

# Showcase: VietQR Core SDK

[English](SHOWCASE.md) · **Tiếng Việt** · [Về README](../README.vi.md)

Tạo và đọc mã chuyển khoản VietQR trên máy chủ của bạn, có thư viện, gateway và plugin.

Tải về: [PowerPoint](vietqr-core-sdk-vi.pptx) · [PDF](vietqr-core-sdk-vi.pdf)

## Giữ thông tin thanh toán trên máy chủ của bạn

| Trước đây | Với dự án này |
| --- | --- |
| Ảnh QR lấy từ dịch vụ bên ngoài | Mã của bạn hoặc gateway riêng tự vẽ |
| Khách gõ số tài khoản, số tiền, nội dung | Ứng dụng ngân hàng tự điền từ mã QR |
| Quét mã chỉ được một chuỗi dài | decode trả ngân hàng, tài khoản, số tiền, nội dung |

## Bộ công cụ có gì

<img src="images/features-vi.png" alt="Tạo mã; Đọc mã; Gateway; Dữ liệu ngân hàng; Liên kết ứng dụng; Plugin">

## Hình ảnh thực tế

**Bảy mẫu SVG của gateway, tài khoản mẫu**

<img src="../presentation/images/shot-templates.png" alt="Bảy mẫu SVG của gateway, tài khoản mẫu">

**Trang studio do gateway cung cấp**

<img src="../presentation/images/shot-studio.png" alt="Trang studio do gateway cung cấp">

## Từ đơn hàng đến chuyển khoản

<img src="images/flow-vi.png" alt="Đơn hàng → Chuỗi mã → Ảnh → Chuyển khoản → Đối soát">

## Trong kho mã có gì

| Thành phần | Nhiệm vụ |
| --- | --- |
| sdks/ (12 thư viện có kiểm thử) | Rust, Go, Node.js, Python, PHP, .NET, C, C++, Dart, Ruby, Kotlin, Swift |
| sdks/ (ngôn ngữ khác) | Thư viện Java có kiểm thử và mẫu ngắn cho khoảng 40 ngôn ngữ |
| server/ | vietqr-gateway, máy chủ HTTP viết bằng Rust |
| plugins/ | WooCommerce, WHMCS và HostBill |
| deploy/ | Docker Compose, dịch vụ Linux, mẫu Caddy và Nginx |
| data/, assets/ | Danh sách ngân hàng, liên kết ứng dụng, logo, phông chữ |

## Mã đầu tiên bằng Python

1. Cài thư viện Python từ kho mã
2. Tạo một chuỗi mã rồi đọc lại
3. Chạy gateway nếu cần ảnh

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

## Điều cần biết

- **Không xác nhận thanh toán.** Hãy đối chiếu nội dung chuyển khoản với sao kê hoặc dịch vụ webhook
- **Nên dùng ảnh SVG.** Ở v1.0.0, PNG của mọi mẫu trừ print bị sai màu: mã có màu trắng, máy quét có thể không đọc được
- **Gateway dùng trong mạng nội bộ.** Đặt sau proxy của bạn và kiểm soát truy cập tại đó

## Xem trước bài giới thiệu

[<img src="images/deck-vi.png" alt="Xem trước bài giới thiệu">](vietqr-core-sdk-vi.pdf)
