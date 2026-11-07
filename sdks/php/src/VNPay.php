<?php

namespace VietQR;

class VNPay
{
    protected string $tmnCode;
    protected string $hashSecret;
    protected string $paymentUrl;
    protected string $returnUrl;
    protected bool $testMode;

    public function __construct(string $tmnCode, string $hashSecret, bool $testMode = true, string $returnUrl = '')
    {
        $this->tmnCode = $tmnCode;
        $this->hashSecret = $hashSecret;
        $this->testMode = $testMode;
        $this->returnUrl = $returnUrl;
        $this->paymentUrl = $testMode
            ? 'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html'
            : 'https://pay.vnpayment.vn/paymentv2/vpcpay.html';
    }

    /**
     * Build VNPay checkout URL with v2.1.0 HMAC-SHA512 signature.
     */
    public function buildPaymentUrl(
        int $amount,
        string $orderInfo,
        string $txnRef,
        string $ipAddr,
        ?string $returnUrl = null,
        ?string $bankCode = null,
        string $orderType = 'other',
        string $locale = 'vn'
    ): string {
        $vnpReturnUrl = $returnUrl ?? $this->returnUrl;
        $vnpCreateDate = date('YmdHis');

        $inputData = [
            'vnp_Version' => '2.1.0',
            'vnp_Command' => 'pay',
            'vnp_TmnCode' => $this->tmnCode,
            'vnp_Amount' => $amount * 100,
            'vnp_CreateDate' => $vnpCreateDate,
            'vnp_CurrCode' => 'VND',
            'vnp_IpAddr' => $ipAddr,
            'vnp_Locale' => $locale,
            'vnp_OrderInfo' => $orderInfo,
            'vnp_OrderType' => $orderType,
            'vnp_ReturnUrl' => $vnpReturnUrl,
            'vnp_TxnRef' => $txnRef,
        ];

        if ($bankCode !== null && trim($bankCode) !== '') {
            $inputData['vnp_BankCode'] = trim($bankCode);
        }

        ksort($inputData);
        $query = '';
        $hashdata = '';
        $i = 0;
        foreach ($inputData as $key => $value) {
            if ($i == 1) {
                $hashdata .= '&' . urlencode($key) . '=' . urlencode((string)$value);
            } else {
                $hashdata .= urlencode($key) . '=' . urlencode((string)$value);
                $i = 1;
            }
            $query .= urlencode($key) . '=' . urlencode((string)$value) . '&';
        }

        $vnpSecureHash = hash_hmac('sha512', $hashdata, $this->hashSecret);
        return $this->paymentUrl . '?' . $query . 'vnp_SecureHash=' . $vnpSecureHash;
    }

    /**
     * Verify VNPay Return / IPN payload with HMAC-SHA512 checksum.
     */
    public function verifyReturn(array $queryParams): array
    {
        $vnpSecureHash = $queryParams['vnp_SecureHash'] ?? null;
        if (!$vnpSecureHash) {
            return ['isValid' => false, 'responseCode' => null, 'message' => 'Missing vnp_SecureHash'];
        }

        $inputData = [];
        foreach ($queryParams as $key => $value) {
            if (substr($key, 0, 4) === 'vnp_' && $key !== 'vnp_SecureHash' && $key !== 'vnp_SecureHashType' && $value !== '') {
                $inputData[$key] = $value;
            }
        }

        ksort($inputData);
        $hashData = '';
        $i = 0;
        foreach ($inputData as $key => $value) {
            if ($i == 1) {
                $hashData .= '&' . urlencode($key) . '=' . urlencode((string)$value);
            } else {
                $hashData .= urlencode($key) . '=' . urlencode((string)$value);
                $i = 1;
            }
        }

        $calculatedHash = hash_hmac('sha512', $hashData, $this->hashSecret);
        $isValid = strcasecmp($calculatedHash, $vnpSecureHash) === 0;

        return [
            'isValid' => $isValid,
            'responseCode' => $queryParams['vnp_ResponseCode'] ?? null,
            'transactionNo' => $queryParams['vnp_TransactionNo'] ?? null,
            'txnRef' => $queryParams['vnp_TxnRef'] ?? null,
            'amount' => isset($queryParams['vnp_Amount']) ? ((int)$queryParams['vnp_Amount']) / 100 : null,
        ];
    }
}
