<?php

namespace VietQR;

class VietQR
{
    private string $bank;
    private string $account;
    private int $amount = 0;
    private ?string $memo = null;
    private ?string $accountName = null;
    private string $serviceType = EMVCo::SERVICE_ACCOUNT;

    public function __construct(string $bankBinOrCode = '', string $account = '')
    {
        $this->bank = $bankBinOrCode;
        $this->account = $account;
    }

    public static function create(string $bankBinOrCode, string $account): self
    {
        return new self($bankBinOrCode, $account);
    }

    public function withAmount(int $amount): self
    {
        $this->amount = $amount;
        return $this;
    }

    public function withMemo(string $memo): self
    {
        $this->memo = $memo;
        return $this;
    }

    public function withAccountName(string $name): self
    {
        $this->accountName = $name;
        return $this;
    }

    public function withServiceType(string $type): self
    {
        $this->serviceType = $type;
        return $this;
    }

    public function build(): string
    {
        $bin = BankCatalog::normalizeToBin($this->bank);
        return EMVCo::build(
            $bin,
            $this->account,
            $this->amount,
            $this->memo,
            $this->accountName,
            $this->serviceType
        );
    }

    public function toQuickLink(string $template = 'compact2', string $baseUrl = '/image', string $format = 'png'): string
    {
        return QuickLink::generate(
            $this->bank,
            $this->account,
            $this->amount,
            $this->memo,
            $this->accountName,
            $template,
            $baseUrl,
            $format
        );
    }

    public function toSvgUrl(string $template = 'compact2', string $baseUrl = '/image'): string
    {
        return $this->toQuickLink($template, $baseUrl, 'svg');
    }

    public function toPngUrl(string $template = 'compact2', string $baseUrl = '/image'): string
    {
        return $this->toQuickLink($template, $baseUrl, 'png');
    }

    public function toDeeplink(string $appId, bool $forIos = false): string
    {
        return Deeplink::generate(
            $appId,
            $this->bank,
            $this->account,
            $this->amount,
            $this->memo,
            $forIos
        );
    }

    public static function verify(string $payload): bool
    {
        return EMVCo::verifyCRC($payload);
    }

    public static function decode(string $payload): array
    {
        return EMVCo::decode($payload);
    }

    public static function parse(string $payload): array
    {
        return EMVCo::decode($payload);
    }
}

class QRPay
{
    public static function parse(string $payload): array
    {
        return EMVCo::decode($payload);
    }

    public static function build(
        string $bankBinOrCode,
        string $account,
        int $amount = 0,
        ?string $memo = null,
        ?string $accountName = null,
        string $serviceType = EMVCo::SERVICE_ACCOUNT
    ): string {
        $bin = BankCatalog::normalizeToBin($bankBinOrCode);
        return EMVCo::build($bin, $account, $amount, $memo, $accountName, $serviceType);
    }
}
