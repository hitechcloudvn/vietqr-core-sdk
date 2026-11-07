# VietQR Payment Gateway for WooCommerce

Cổng thanh toán tự động VietQR (NAPAS 247) chuẩn EMVCo dành cho WordPress WooCommerce.

## 🚀 Tính năng nổi bật

- **Tạo mã VietQR tự động**: Hiển thị mã QR ngân hàng động theo giá trị đơn hàng và mã đơn hàng (Memo: `DH12345`).
- **7 Giao diện mẫu Vector**: Hỗ trợ đầy đủ các template `compact2`, `compact`, `qr_only`, `print`, `loax`, `vietqr_pro`, `payos`.
- **Hỗ trợ 54+ Ngân Hàng**: Vietcombank, MB Bank, Techcombank, BIDV, VietinBank, TPBank, VPBank, ACB, Agribank, MoMo, ZaloPay...
- **Nút Copy tiện lợi**: Sao chép số tài khoản, số tiền và nội dung chuyển khoản chỉ với 1 click.
- **Tự động nhận diện thanh toán (Webhook / IPN)**: Nhận thông báo giao dịch từ VietQR Gateway, Casso, Seva, PayOS hoặc SMS/App notification và tự động chuyển trạng thái đơn hàng sang `Processing` hoặc `Completed`.
- **Auto-polling Realtime**: Khách hàng thanh toán xong trên điện thoại, màn hình máy tính tự động cập nhật và chuyển sang trang thành công sau 2-3 giây!

## 📦 Cài đặt

1. Tải thư mục `plugins/wordpress-woocommerce` hoặc nén thành file `vietqr-woocommerce.zip`.
2. Vào **WordPress Admin** -> **Plugins** -> **Add New** -> **Upload Plugin**.
3. Kích hoạt plugin **VietQR Payment Gateway for WooCommerce**.
4. Vào **WooCommerce** -> **Settings** -> **Payments** -> Chọn **VietQR** để cấu hình:
   - Chọn ngân hàng thụ hưởng và nhập số tài khoản, tên chủ tài khoản.
   - Nhập tiền tố nội dung (mặc định: `DH`).
   - Cài đặt Secret Key cho Webhook.

## 🔗 Cấu hình Webhook nhận tiền tự động

Đường dẫn Webhook nhận biến động số dư:
```
https://your-domain.com/?wc-api=wc_gateway_vietqr
```

Khi có biến động số dư chuyển vào tài khoản, hệ thống gửi HTTP POST kèm header `X-VietQR-Signature` hoặc parameter `secret`. Đơn hàng sẽ tự động hoàn tất và ghi chú lịch sử giao dịch.

## 📄 Bản quyền

Phát hành theo giấy phép MIT bởi **HiTechCloud Vietnam** · Pho Tue SoftWare Solutions JSC.
