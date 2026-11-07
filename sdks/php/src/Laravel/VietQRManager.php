<?php

namespace VietQR\Laravel;

use VietQR\VietQR;
use VietQR\QuickLink;
use VietQR\Deeplink;
use VietQR\BankCatalog;

class VietQRManager
{
    protected array $config;

    public function __construct(array $config = [])
    {
        $this->config = $config;
    }

    /**
     * Generate standard NAPAS 247 EMVCo QR Code payload.
     */
    public function generate(
        ?string $bank = null,
        ?string $account = null,
        ?int $amount = null,
        ?string $memo = null,
        ?string $accountName = null,
        string $serviceType = VietQR::SERVICE_ACCOUNT
    ): string {
        $bank = $bank ?? $this->config['default_bank'] ?? '970422';
        $account = $account ?? $this->config['default_account'] ?? '';
        $accountName = $accountName ?? $this->config['default_account_name'] ?? null;

        $vietqr = VietQR::create($bank, $account, $serviceType);

        if ($amount !== null) {
            $vietqr->setAmount($amount);
        }
        if ($memo !== null) {
            $vietqr->setMemo($memo);
        }
        if ($accountName !== null) {
            $vietqr->setAccountName($accountName);
        }

        return $vietqr->build();
    }

    /**
     * Generate an image QuickLink URL.
     */
    public function quicklink(
        ?string $bank = null,
        ?string $account = null,
        ?int $amount = null,
        ?string $memo = null,
        ?string $accountName = null,
        ?string $template = null,
        ?string $domain = null
    ): string {
        $bank = $bank ?? $this->config['default_bank'] ?? '970422';
        $account = $account ?? $this->config['default_account'] ?? '';
        $accountName = $accountName ?? $this->config['default_account_name'] ?? null;
        $template = $template ?? $this->config['default_template'] ?? 'compact2';
        $domain = $domain ?? $this->config['gateway_url'] ?? 'https://vietqr.net';

        $ql = QuickLink::create($bank, $account)
            ->setTemplate($template)
            ->setDomain($domain);

        if ($amount !== null) {
            $ql->setAmount($amount);
        }
        if ($memo !== null) {
            $ql->setMemo($memo);
        }
        if ($accountName !== null) {
            $ql->setAccountName($accountName);
        }

        return $ql->toUrl();
    }

    /**
     * Generate Deeplinks for mobile banking and wallet applications.
     */
    public function deeplink(
        ?string $bank = null,
        ?string $account = null,
        ?int $amount = null,
        ?string $memo = null
    ): Deeplink {
        $bank = $bank ?? $this->config['default_bank'] ?? '970422';
        $account = $account ?? $this->config['default_account'] ?? '';

        $dl = Deeplink::create($bank, $account);
        if ($amount !== null) {
            $dl->setAmount($amount);
        }
        if ($memo !== null) {
            $dl->setMemo($memo);
        }
        return $dl;
    }

    /**
     * Query bank catalog by BIN or short name.
     */
    public function bank(string $identifier): ?array
    {
        return BankCatalog::find($identifier);
    }

    /**
     * Retrieve all supported banks in Vietnam.
     */
    public function allBanks(): array
    {
        return BankCatalog::all();
    }

    /**
     * Parse and validate EMVCo QR code payload.
     */
    public function parse(string $payload): ?array
    {
        return VietQR::parse($payload);
    }
}
