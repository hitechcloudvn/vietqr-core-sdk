<?php
/**
 * VietQR Payment Gateway Module for WHMCS
 * Standard EMVCo / NAPAS 247 Instant Bank Transfer
 * Author: HiTechCloud Vietnam <contact@hitechcloud.vn>
 * License: MIT
 */

if (!defined("WHMCS")) {
    die("This file cannot be accessed directly");
}

function vietqr_MetaData()
{
    return [
        'DisplayName' => 'VietQR (Chuyển Khoản Ngân Hàng Tự Động NAPAS 247)',
        'APIVersion' => '1.1',
        'DisableLocalCreditCardInput' => true,
        'TokenisedStorage' => false,
    ];
}

function vietqr_config()
{
    return [
        'FriendlyName' => [
            'Type' => 'System',
            'Value' => 'VietQR (NAPAS 247)',
        ],
        'bank_bin' => [
            'FriendlyName' => 'Ngân hàng thụ hưởng',
            'Type' => 'dropdown',
            'Options' => [
                '970422' => 'MB Bank (970422)',
                '970436' => 'Vietcombank (970436)',
                '970407' => 'Techcombank (970407)',
                '970415' => 'VietinBank (970415)',
                '970418' => 'BIDV (970418)',
                '970423' => 'TPBank (970423)',
                '970432' => 'VPBank (970432)',
                '970416' => 'ACB (970416)',
                '970405' => 'Agribank (970405)',
                '970403' => 'Sacombank (970403)',
                '970437' => 'HDBank (970437)',
                '970443' => 'SHB (970443)',
                '970441' => 'VIB (970441)',
                '970448' => 'OCB (970448)',
                '970454' => 'Timo / Bản Việt (970454)',
                '971025' => 'Ví MoMo (971025)',
                '971101' => 'Ví ZaloPay (971101)',
            ],
            'Default' => '970422',
            'Description' => 'Chọn ngân hàng hoặc ví nhận tiền',
        ],
        'account_number' => [
            'FriendlyName' => 'Số tài khoản thụ hưởng',
            'Type' => 'text',
            'Size' => '25',
            'Default' => '',
            'Description' => 'Nhập số tài khoản ngân hàng nhận tiền',
        ],
        'account_name' => [
            'FriendlyName' => 'Tên chủ tài khoản',
            'Type' => 'text',
            'Size' => '30',
            'Default' => '',
            'Description' => 'Tên chủ tài khoản (viết hoa không dấu)',
        ],
        'template' => [
            'FriendlyName' => 'Mẫu thiết kế mã VietQR',
            'Type' => 'dropdown',
            'Options' => [
                'compact2' => 'compact2 (Hiện đại, tối ưu màn hình)',
                'compact' => 'compact (Tối giản)',
                'qr_only' => 'qr_only (Chỉ mã QR)',
                'print' => 'print (Mẫu in hóa đơn)',
                'payos' => 'payos (Giao diện thanh toán PayOS)',
            ],
            'Default' => 'compact2',
        ],
        'memo_prefix' => [
            'FriendlyName' => 'Tiền tố nội dung chuyển khoản',
            'Type' => 'text',
            'Size' => '10',
            'Default' => 'INV',
            'Description' => 'Nội dung chuyển khoản sẽ là TiềnTố + SốHóaĐơn (ví dụ: INV12345)',
        ],
        'gateway_url' => [
            'FriendlyName' => 'Địa chỉ máy chủ VietQR Gateway',
            'Type' => 'text',
            'Size' => '50',
            'Default' => 'https://vietqr-core-sdk.hitechcloud.vn',
            'Description' => 'Mặc định: https://vietqr-core-sdk.hitechcloud.vn hoặc máy chủ tự host (http://localhost:8080)',
        ],
        'webhook_secret' => [
            'FriendlyName' => 'Mã bí mật Webhook (Secret Key)',
            'Type' => 'password',
            'Size' => '40',
            'Default' => '',
            'Description' => 'Dùng để xác thực chữ ký Webhook nhận biến động số dư',
        ],
    ];
}

function vietqr_link($params)
{
    $invoiceId = $params['invoiceid'];
    $amount = (int) $params['amount'];
    $bin = $params['bank_bin'];
    $acc = $params['account_number'];
    $name = $params['account_name'];
    $template = $params['template'];
    $prefix = $params['memo_prefix'];
    $memo = $prefix . $invoiceId;
    $gatewayUrl = rtrim($params['gateway_url'], '/');

    $qrUrl = "{$gatewayUrl}/image/{$bin}-{$acc}-{$template}.png?amount={$amount}&addInfo=" . rawurlencode($memo) . "&accountName=" . rawurlencode($name);

    $html = '
    <div style="max-width: 440px; margin: 15px auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 14px; background: #ffffff; text-align: center; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); font-family: -apple-system, sans-serif;">
        <h4 style="margin: 0 0 6px; font-weight: 700; color: #0f172a;">Quét Mã VietQR Thanh Toán</h4>
        <p style="margin: 0 0 14px; font-size: 12px; color: #64748b;">Mở app ngân hàng bất kỳ để quét mã và chuyển tiền tức thì</p>
        
        <div style="background: #f8fafc; padding: 12px; border-radius: 10px; border: 1px solid #f1f5f9; display: inline-block; margin-bottom: 14px;">
            <img src="' . htmlspecialchars($qrUrl) . '" alt="VietQR Invoice ' . htmlspecialchars($invoiceId) . '" style="max-width: 100%; height: auto; border-radius: 6px;" />
        </div>

        <div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; text-align: left; font-size: 13px; margin-bottom: 12px;">
            <div style="padding: 8px 12px; border-bottom: 1px solid #f1f5f9; display: flex; justify-content: space-between;">
                <span style="color: #64748b;">Số tài khoản:</span>
                <strong>' . htmlspecialchars($acc) . '</strong>
            </div>
            <div style="padding: 8px 12px; border-bottom: 1px solid #f1f5f9; display: flex; justify-content: space-between;">
                <span style="color: #64748b;">Chủ tài khoản:</span>
                <span>' . htmlspecialchars($name) . '</span>
            </div>
            <div style="padding: 8px 12px; border-bottom: 1px solid #f1f5f9; display: flex; justify-content: space-between;">
                <span style="color: #64748b;">Số tiền:</span>
                <strong style="color: #059669; font-size: 15px;">' . number_format($amount, 0, ',', '.') . ' đ</strong>
            </div>
            <div style="padding: 8px 12px; display: flex; justify-content: space-between;">
                <span style="color: #64748b;">Nội dung:</span>
                <strong style="color: #0284c7; font-family: monospace;">' . htmlspecialchars($memo) . '</strong>
            </div>
        </div>

        <div style="font-size: 11px; color: #b45309; background: #fef3c7; padding: 8px; border-radius: 6px; margin-bottom: 10px;">
            ⚠️ Vui lòng giữ nguyên nội dung chuyển khoản để hóa đơn tự động kích hoạt sau 1-3 phút.
        </div>
    </div>
    ';

    return $html;
}
