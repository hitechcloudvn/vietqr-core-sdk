<?php

namespace VietQR;

class QuickLink
{
    /**
     * Generate link-based QR image URL hosted on your own server/domain.
     * Defaults to relative "/image" path.
     */
    public static function generate(
        string $bankBinOrCode,
        string $account,
        int $amount = 0,
        ?string $memo = null,
        ?string $accountName = null,
        string $template = 'compact2',
        string $baseUrl = '/image'
    ): string {
        $base = rtrim($baseUrl, '/');
        $bin = BankCatalog::normalizeToBin($bankBinOrCode);

        $url = "{$base}/{$bin}-{$account}-{$template}.png";
        $params = [];

        if ($amount > 0) {
            $params[] = "amount=" . $amount;
        }
        if ($memo !== null && trim($memo) !== '') {
            $params[] = "addInfo=" . urlencode(trim($memo));
        }
        if ($accountName !== null && trim($accountName) !== '') {
            $params[] = "accountName=" . urlencode(trim($accountName));
        }

        if (!empty($params)) {
            $url .= '?' . implode('&', $params);
        }

        return $url;
    }
}
