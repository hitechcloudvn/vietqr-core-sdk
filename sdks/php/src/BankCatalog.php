<?php

namespace VietQR;

class BankCatalog
{
    private static ?array $banks = null;
    private static array $byBin = [];
    private static array $byCode = [];

    private static function init(): void
    {
        if (self::$banks !== null) return;
        $json = file_get_contents(__DIR__ . '/data/banks.json');
        self::$banks = json_decode($json, true) ?: [];
        foreach (self::$banks as $b) {
            self::$byBin[strtolower($b['bin'])] = $b;
            self::$byCode[strtolower($b['code'])] = $b;
            self::$byCode[strtolower($b['shortName'])] = $b;
        }
    }

    public static function all(): array
    {
        self::init();
        return self::$banks;
    }

    public static function find(string $codeOrBin): ?array
    {
        self::init();
        $clean = strtolower(trim($codeOrBin));
        return self::$byBin[$clean] ?? self::$byCode[$clean] ?? null;
    }

    public static function normalizeToBin(string $codeOrBin): string
    {
        $b = self::find($codeOrBin);
        return $b ? $b['bin'] : trim($codeOrBin);
    }
}
