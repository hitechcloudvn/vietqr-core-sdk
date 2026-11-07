<?php
/**
 * VietQR Payment Gateway Module for HostBill
 * Standard EMVCo / NAPAS 247 Bank Transfer
 * Author: HiTechCloud Vietnam <contact@hitechcloud.vn>
 * License: MIT
 */

class vietqr extends PaymentModule
{
    protected $name = 'VietQR';
    protected $description = 'Cổng thanh toán tự động VietQR (NAPAS 247) cho HostBill';
    protected $version = '2.0.0';

    protected $configuration = [
        'bank_bin' => [
            'value' => '970422',
            'type' => 'input',
            'description' => 'Mã BIN ngân hàng thụ hưởng (970422: MB, 970436: VCB, 970407: TCB, 970415: CTG, 970418: BIDV, 970423: TPB, 970432: VPB, 970416: ACB)',
        ],
        'account_number' => [
            'value' => '',
            'type' => 'input',
            'description' => 'Số tài khoản ngân hàng nhận tiền',
        ],
        'account_name' => [
            'value' => '',
            'type' => 'input',
            'description' => 'Tên chủ tài khoản (viết hoa không dấu)',
        ],
        'template' => [
            'value' => 'compact2',
            'type' => 'select',
            'default' => [
                'compact2' => 'compact2 (Hiện đại, khuyên dùng)',
                'compact' => 'compact (Tối giản)',
                'qr_only' => 'qr_only (Chỉ mã QR)',
                'print' => 'print (Mẫu in hóa đơn)',
                'payos' => 'payos (Giao diện PayOS)',
            ],
            'description' => 'Mẫu thiết kế mã QR',
        ],
        'memo_prefix' => [
            'value' => 'HB',
            'type' => 'input',
            'description' => 'Tiền tố nội dung chuyển tiền (ví dụ: HB thì nội dung là HB12345)',
        ],
        'gateway_url' => [
            'value' => 'https://vietqr-core-sdk.hitechcloud.vn',
            'type' => 'input',
            'description' => 'Địa chỉ máy chủ VietQR Gateway (mặc định https://vietqr-core-sdk.hitechcloud.vn hoặc máy chủ tự host)',
        ],
        'webhook_secret' => [
            'value' => '',
            'type' => 'password',
            'description' => 'Khóa bí mật xác thực Webhook nhận tiền',
        ],
    ];

    public function drawForm($invoice_id)
    {
        $invoice = $this->getInvoice($invoice_id);
        if (!$invoice) {
            return '<div class="alert alert-danger">Invoice not found</div>';
        }

        $amount = (int) $invoice['total'];
        $bin = $this->configuration['bank_bin']['value'];
        $acc = $this->configuration['account_number']['value'];
        $name = $this->configuration['account_name']['value'];
        $template = $this->configuration['template']['value'];
        $prefix = $this->configuration['memo_prefix']['value'];
        $memo = $prefix . $invoice_id;
        $gatewayUrl = rtrim($this->configuration['gateway_url']['value'], '/');

        $qrUrl = "{$gatewayUrl}/image/{$bin}-{$acc}-{$template}.png?amount={$amount}&addInfo=" . rawurlencode($memo) . "&accountName=" . rawurlencode($name);

        $html = '
        <div style="max-width: 460px; margin: 20px auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px; background: #ffffff; text-align: center; box-shadow: 0 10px 15px -3px rgba(0,0,0,0.05); font-family: -apple-system, sans-serif;">
            <h3 style="margin: 0 0 6px; font-weight: 700; color: #0f172a;">Quét Mã VietQR Để Thanh Toán</h3>
            <p style="margin: 0 0 16px; font-size: 13px; color: #64748b;">Mở bất kỳ app ngân hàng để quét mã QR và thanh toán tức thì</p>

            <div style="background: #f8fafc; padding: 14px; border-radius: 12px; border: 1px solid #f1f5f9; display: inline-block; margin-bottom: 16px;">
                <img src="' . htmlspecialchars($qrUrl) . '" alt="VietQR Invoice #' . htmlspecialchars($invoice_id) . '" style="max-width: 100%; height: auto; border-radius: 8px;" />
            </div>

            <div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 10px; text-align: left; font-size: 13px; margin-bottom: 14px;">
                <div style="padding: 10px 14px; border-bottom: 1px solid #f1f5f9; display: flex; justify-content: space-between;">
                    <span style="color: #64748b;">Số tài khoản:</span>
                    <strong>' . htmlspecialchars($acc) . '</strong>
                </div>
                <div style="padding: 10px 14px; border-bottom: 1px solid #f1f5f9; display: flex; justify-content: space-between;">
                    <span style="color: #64748b;">Chủ tài khoản:</span>
                    <span>' . htmlspecialchars($name) . '</span>
                </div>
                <div style="padding: 10px 14px; border-bottom: 1px solid #f1f5f9; display: flex; justify-content: space-between;">
                    <span style="color: #64748b;">Số tiền:</span>
                    <strong style="color: #059669; font-size: 16px;">' . number_format($amount, 0, ',', '.') . ' đ</strong>
                </div>
                <div style="padding: 10px 14px; display: flex; justify-content: space-between;">
                    <span style="color: #64748b;">Nội dung:</span>
                    <strong style="color: #0284c7; font-family: monospace;">' . htmlspecialchars($memo) . '</strong>
                </div>
            </div>

            <div style="font-size: 11px; color: #b45309; background: #fef3c7; padding: 10px; border-radius: 8px;">
                ⚠️ Vui lòng giữ nguyên nội dung chuyển khoản để hệ thống HostBill tự động gạch nợ hóa đơn.
            </div>
        </div>
        ';

        return $html;
    }

    public function callback()
    {
        $raw = file_get_contents('php://input');
        $secret = $this->configuration['webhook_secret']['value'];

        if (!empty($secret)) {
            $headers = getallheaders();
            $sig = $headers['X-VietQR-Signature'] ?? $_GET['secret'] ?? '';
            if ($sig !== $secret) {
                $hash = hash_hmac('sha256', $raw, $secret);
                if (!hash_equals($hash, $sig)) {
                    http_response_code(401);
                    echo json_encode(['success' => false, 'message' => 'Invalid signature']);
                    exit;
                }
            }
        }

        $data = json_decode($raw, true);
        if (!$data) {
            $data = $_POST;
        }

        $content = $data['description'] ?? $data['content'] ?? $data['memo'] ?? '';
        $amount = (float)($data['amount'] ?? 0);
        $transId = $data['transaction_id'] ?? $data['tid'] ?? $data['id'] ?? uniqid('tx_');

        if (empty($content)) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Missing memo']);
            exit;
        }

        $prefix = $this->configuration['memo_prefix']['value'] ?? 'HB';
        $pattern = '/' . preg_quote($prefix, '/') . '(\d+)/i';

        if (!preg_match($pattern, $content, $matches)) {
            echo json_encode(['success' => false, 'message' => 'Memo mismatch']);
            exit;
        }

        $invoiceId = (int)$matches[1];
        $invoice = $this->getInvoice($invoiceId);
        if (!$invoice) {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Invoice not found']);
            exit;
        }

        $this->addTransaction([
            'invid' => $invoiceId,
            'trans_id' => $transId,
            'fee' => 0,
            'amount' => $amount,
        ]);

        $this->logTransaction([
            'status' => 'Successful',
            'invoice_id' => $invoiceId,
            'trans_id' => $transId,
            'amount' => $amount,
        ]);

        header('Content-Type: application/json');
        echo json_encode(['success' => true, 'invoice_id' => $invoiceId, 'transaction_id' => $transId]);
        exit;
    }
}
