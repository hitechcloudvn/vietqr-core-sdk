# VietQR Payment Gateway Module for HostBill

Module cổng thanh toán tự động VietQR (chuẩn NAPAS 247) cho nền tảng quản lý hosting và đám mây **HostBill**.

---

## 🌟 Tính Năng Nổi Bật

- **Mã QR Động Chuẩn EMVCo**: Tự động sinh mã VietQR gắn sẵn số tiền hóa đơn và mã tham chiếu `HB{invoice_id}`.
- **Tương Thích Mọi App Ngân Hàng**: Hỗ trợ hơn 45+ ứng dụng ngân hàng và ví điện tử Việt Nam (MB, Vietcombank, Techcombank, VPBank, ACB, MoMo, ZaloPay,...).
- **Gạch Nợ Tự Động (Auto-Mark Paid)**: Tích hợp Webhook endpoint tự động ghi nhận thanh toán và kích hoạt hosting/VPS tức thì khi nhận được tiền.
- **Hỗ Trợ Chữ Ký Bảo Mật HMAC-SHA256**: Xác thực webhook an toàn, chống giả mạo request.
- **Tuỳ Chọn Template Đa Dạng**: Hỗ trợ 5 mẫu giao diện VietQR: `compact2`, `compact`, `qr_only`, `print`, `payos`.

---

## 📦 Cài Đặt

1. Sao chép thư mục `includes/modules/Payment/vietqr` vào thư mục cài đặt HostBill của bạn:
   ```bash
   cp -r plugins/hostbill/includes/modules/Payment/vietqr /path/to/hostbill/includes/modules/Payment/
   ```
2. Đăng nhập vào trang quản trị HostBill (**Admin Area**).
3. Điều hướng tới **Settings** > **Modules** > **Payment Modules**.
4. Tìm **VietQR** trong danh sách và bấm **Activate**.

---

## ⚙️ Cấu Hình

Sau khi kích hoạt, cấu hình các trường sau:

| Trường | Giải thích | Ví dụ |
| :--- | :--- | :--- |
| **Mã BIN Ngân Hàng** | Mã BIN định danh 6 số theo chuẩn NAPAS | `970422` (MBBank) |
| **Số Tài Khoản** | Số tài khoản ngân hàng nhận tiền | `0123456789` |
| **Tên Chủ Tài Khoản** | Tên đầy đủ người thụ hưởng (viết hoa không dấu) | `NGUYEN VAN A` |
| **Mẫu Mã QR** | Giao diện hiển thị VietQR | `compact2` |
| **Tiền Tố Nội Dung** | Ký tự mở đầu nội dung chuyển khoản | `HB` |
| **Địa Chỉ Gateway** | Endpoint dịch vụ tạo QR (tự host hoặc mặc định) | `https://vietqr-core-sdk.hitechcloud.vn` |
| **Webhook Secret** | Khóa bí mật đối soát thanh toán tự động | `hb_secret_token_123` |

---

## 🔔 Cấu Hình Webhook Tự Động Gạch Nợ

Webhook URL nhận thông báo giao dịch chuyển khoản thành công:
```
https://your-hostbill-domain.com/index.php?/admin/callback/vietqr
```

### Payload Webhook Mẫu:
```json
{
  "id": "tx_20250505_9988",
  "amount": 250000,
  "description": "HB1042 thanh toan hosting",
  "timestamp": 1746403200
}
```

Khi nhận được webhook, module sẽ:
1. Xác thực HMAC-SHA256 hoặc token bí mật.
2. Trích xuất mã hóa đơn `HB1042` -> Hóa đơn `#1042`.
3. Kiểm tra số tiền và tự động thêm Transaction vào hóa đơn trong HostBill.
4. Kích hoạt dịch vụ tương ứng cho khách hàng.

---

## 📄 Bản Quyền

Phát hành theo giấy phép **MIT License**.
Bản quyền thuộc về **HiTechCloud Vietnam** <contact@hitechcloud.vn> & **Pho Tue SoftWare Solutions JSC**.
