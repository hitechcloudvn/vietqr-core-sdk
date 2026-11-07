<?php

namespace VietQR;

class QuickLink
{
    /**
     * Generate link-based QR image URL hosted on your own server/domain.
     * Defaults to relative "/image" path. Supports PNG and SVG formats.
     */
    public static function generate(
        string $bankBinOrCode,
        string $account,
        int $amount = 0,
        ?string $memo = null,
        ?string $accountName = null,
        string $template = 'compact2',
        string $baseUrl = '/image',
        string $format = 'png'
    ): string {
        $base = rtrim($baseUrl, '/');
        $bin = BankCatalog::normalizeToBin($bankBinOrCode);
        $ext = strtolower($format) === 'svg' ? '.svg' : '.png';

        $url = "{$base}/{$bin}-{$account}-{$template}{$ext}";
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

    public static function svg(
        string $bankBinOrCode,
        string $account,
        int $amount = 0,
        ?string $memo = null,
        ?string $accountName = null,
        string $template = 'compact2',
        string $baseUrl = '/image'
    ): string {
        return self::generate($bankBinOrCode, $account, $amount, $memo, $accountName, $template, $baseUrl, 'svg');
    }
}
