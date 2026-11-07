<?php

namespace VietQR;

class Deeplink
{
    private static ?array $deeplinks = null;
    private static array $byApp = [];

    private static function init(): void
    {
        if (self::$deeplinks !== null) return;
        $json = file_get_contents(__DIR__ . '/data/deeplinks.json');
        self::$deeplinks = json_decode($json, true) ?: [];
        foreach (self::$deeplinks as $d) {
            self::$byApp[strtolower($d['appId'])] = $d;
            self::$byApp[strtolower($d['bankCode'])] = $d;
            self::$byApp[$d['bin']] = $d;
        }
    }

    public static function all(): array
    {
        self::init();
        return self::$deeplinks;
    }

    public static function find(string $appId): ?array
    {
        self::init();
        return self::$byApp[strtolower(trim($appId))] ?? null;
    }

    public static function generate(
        string $appId,
        string $bankBinOrCode,
        string $account,
        int $amount = 0,
        ?string $memo = null,
        bool $forIos = false
    ): string {
        $app = self::find($appId);
        if (!$app) {
            throw new \InvalidArgumentException("App '$appId' not supported for deeplink.");
        }
        $bin = BankCatalog::normalizeToBin($bankBinOrCode);

        if ($forIos && !empty($app['iosScheme'])) {
            if ($app['appId'] === 'mb') {
                return $app['iosScheme'] . "transfer?bank=" . urlencode($bin) . "&acc=" . urlencode($account) . "&amount=" . $amount;
            }
            if ($app['appId'] === 'bidv') {
                return $app['iosScheme'] . "payment?bank=" . urlencode($bin) . "&acc=" . urlencode($account) . "&amount=" . $amount;
            }
            return $app['iosScheme'];
        }

        $fallback = "/qr/pay?app=" . urlencode($app['appId']) . "&ba=" . urlencode($account) . "@" . urlencode($bin) . "&am=" . $amount . "&tn=" . urlencode($memo ?? '');

        return "intent://" . $app['androidIntentHost'] . "#Intent;scheme=" . $app['androidScheme'] . ";package=" . $app['androidPackage'] . ";S.browser_fallback_url=" . urlencode($fallback) . ";end";
    }
}
