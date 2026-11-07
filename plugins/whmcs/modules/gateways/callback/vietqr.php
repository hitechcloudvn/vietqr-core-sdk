<?php
/**
 * VietQR Payment Gateway Callback Handler for WHMCS
 * Author: HiTechCloud Vietnam <contact@hitechcloud.vn>
 * License: MIT
 */

// Require libraries needed for gateway module functions
require_once __DIR__ . '/../../../init.php';
require_once __DIR__ . '/../../../includes/gatewayfunctions.php';
require_once __DIR__ . '/../../../includes/invoicefunctions.php';

$gatewayModuleName = 'vietqr';
$gatewayParams = getGatewayVariables($gatewayModuleName);

if (!$gatewayParams['type']) {
    die("Module Not Activated");
}

$rawInput = file_get_contents('php://input');
$headers = getallheaders();

// Verify Secret
if (!empty($gatewayParams['webhook_secret'])) {
    $sigHeader = $headers['X-VietQR-Signature'] ?? $_GET['secret'] ?? '';
    if ($sigHeader !== $gatewayParams['webhook_secret']) {
        $computed = hash_hmac('sha256', $rawInput, $gatewayParams['webhook_secret']);
        if (!hash_equals($computed, $sigHeader)) {
            http_response_code(401);
            echo json_encode(['success' => false, 'message' => 'Invalid webhook signature']);
            exit;
        }
    }
}

$data = json_decode($rawInput, true);
if (!$data) {
    $data = $_POST;
}

$content = $data['description'] ?? $data['content'] ?? $data['memo'] ?? '';
$amount = (float)($data['amount'] ?? 0);
$transactionId = $data['transaction_id'] ?? $data['tid'] ?? $data['id'] ?? uniqid('tx_');

if (empty($content)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Missing transaction memo']);
    exit;
}

$prefix = $gatewayParams['memo_prefix'] ?? 'INV';
$pattern = '/' . preg_quote($prefix, '/') . '(\d+)/i';

if (!preg_match($pattern, $content, $matches)) {
    echo json_encode(['success' => false, 'message' => 'Memo does not match invoice format']);
    exit;
}

$invoiceId = (int)$matches[1];
$invoiceId = checkCbInvoiceID($invoiceId, $gatewayParams['name']);
checkCbTransID($transactionId);

// Add invoice payment (0 payment fee)
addInvoicePayment(
    $invoiceId,
    $transactionId,
    $amount,
    0,
    $gatewayModuleName
);

logTransaction($gatewayParams['name'], $data, "Successful");

header('Content-Type: application/json');
echo json_encode(['success' => true, 'invoice_id' => $invoiceId, 'transaction_id' => $transactionId]);
