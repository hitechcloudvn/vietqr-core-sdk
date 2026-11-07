<?php

require_once __DIR__ . '/../src/BankCatalog.php';
require_once __DIR__ . '/../src/EMVCo.php';
require_once __DIR__ . '/../src/Deeplink.php';
require_once __DIR__ . '/../src/QuickLink.php';
require_once __DIR__ . '/../src/VietQR.php';
require_once __DIR__ . '/../src/VNPay.php';

use VietQR\VietQR;
use VietQR\VNPay;

$qr = VietQR::create('970422', '0352350917')->withAmount(50000)->withMemo('Don hang 1');
$payload = $qr->build();
if (!VietQR::verify($payload)) {
    echo "CRC failed\n";
    exit(1);
}

$svg = $qr->toSvgUrl('compact2', 'https://qr.mydomain.vn');
if (!str_starts_with($svg, 'https://qr.mydomain.vn/970422-0352350917-compact2.svg')) {
    echo "SVG failed: $svg\n";
    exit(1);
}

$png = $qr->toPngUrl('compact2', 'https://qr.mydomain.vn');
if (!str_starts_with($png, 'https://qr.mydomain.vn/970422-0352350917-compact2.png')) {
    echo "PNG failed: $png\n";
    exit(1);
}

$vnp = new VNPay('TMNTEST', 'SECRETKEY123', true);
$url = $vnp->buildPaymentUrl(100000, 'Test', 'REF123', '127.0.0.1', 'https://cb.vn');
if (!str_contains($url, 'vnp_Amount=10000000') || !str_contains($url, 'vnp_SecureHash=')) {
    echo "VNPay failed: $url\n";
    exit(1);
}

// Card Transfer & Decode Test
$cardQr = VietQR::create('VCB', '9704360012345678')
    ->withAmount(250000)
    ->withMemo('Thanh toan the')
    ->withAccountName('Nguyen Van B')
    ->withServiceType(\VietQR\EMVCo::SERVICE_CARD);
$cardPayload = $cardQr->build();
if (!str_contains($cardPayload, 'QRIBFTTC')) {
    echo "Card service QRIBFTTC missing in payload\n";
    exit(1);
}
$decoded = VietQR::decode($cardPayload);
if (!$decoded['isValid'] || $decoded['bin'] !== '970436' || $decoded['account'] !== '9704360012345678' || $decoded['amount'] != 250000 || $decoded['serviceType'] !== 'QRIBFTTC') {
    echo "Decode failed: " . json_encode($decoded) . "\n";
    exit(1);
}

echo "All PHP standalone tests passed successfully!\n";
