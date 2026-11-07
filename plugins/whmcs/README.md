# VietQR Payment Gateway Module for WHMCS

Module thanh toán tự động quét mã VietQR (NAPAS 247) dành cho hệ thống quản lý dịch vụ hosting/VPS WHMCS.

## 🚀 Tính năng

- **Tự động tạo mã QR trên Hóa đơn**: Khách hàng mở hóa đơn `viewinvoice.php` là thấy ngay mã VietQR kèm số hóa đơn trong nội dung (`INV{id}`).
- **Hỗ trợ 54+ ngân hàng**: VCB, MB, Techcombank, BIDV, VietinBank, TPBank, VPBank, ACB, MoMo, ZaloPay...
- **Tự động gạch nợ hóa đơn (Instant Automation)**: Khi khách hàng chuyển khoản thành công, webhook cập nhật ngay lập tức sang trạng thái `Paid` và hệ thống WHMCS tự động kích hoạt dịch vụ hosting/VPS/tên miền cho khách hàng.
- **Bảo mật chữ ký Webhook HMAC-SHA256**: Ngăn chặn giả mạo thông báo thanh toán.

## 📦 Cài đặt

1. Sao chép thư mục `modules/` trong plugin này vào thư mục gốc của WHMCS:
   ```
   whmcs/modules/gateways/vietqr.php
   whmcs/modules/gateways/callback/vietqr.php
   ```
2. Đăng nhập vào **WHMCS Admin** -> **Setup** -> **Payments** -> **Payment Gateways** (hoặc **System Settings** -> **Payment Gateways** trên WHMCS 8.x).
3. Chọn tab **All Payment Gateways**, tìm **VietQR (Chuyển Khoản Ngân Hàng Tự Động NAPAS 247)** và nhấn **Activate**.
4. Điền các thông tin:
   - Ngân hàng thụ hưởng (MB, VCB...)
   - Số tài khoản
   - Tên chủ tài khoản
   - Tiền tố nội dung (mặc định: `INV`)
   - Webhook Secret Key
5. Nhấn **Save Changes**.

## 🔗 Cấu hình Webhook nhận biến động số dư

Đường dẫn Callback URL:
```
https://your-whmcs-domain.com/modules/gateways/callback/vietqr.php
```

Hỗ trợ webhook từ VietQR Gateway, Casso, Seva, PayOS hoặc bất kỳ dịch vụ đọc biến động số dư ngân hàng nào.
