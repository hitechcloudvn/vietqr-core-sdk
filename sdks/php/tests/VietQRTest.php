<?php

namespace VietQR\Tests;

use PHPUnit\Framework\TestCase;
use VietQR\VietQR;
use VietQR\BankCatalog;

class VietQRTest extends TestCase
{
    public function testBuildAndVerify(): void
    {
        $qr = VietQR::create('970422', '0352350917')
            ->withAmount(50000)
            ->withMemo('Ung ho quy vaccine')
            ->withAccountName('Nguyen Van A');

        $payload = $qr->build();
        $this->assertNotEmpty($payload);
        $this->assertTrue(VietQR::verify($payload));
        $this->assertStringContainsString('970422', $payload);
        $this->assertStringContainsString('0352350917', $payload);
        $this->assertStringContainsString('50000', $payload);
    }

    public function testBankCatalog(): void
    {
        $bank = BankCatalog::find('TCB');
        $this->assertNotNull($bank);
        $this->assertEquals('970407', $bank['bin']);
        $this->assertStringStartsWith('/assets/banks/', $bank['logo']);
    }

    public function testQuicklinkLocal(): void
    {
        $link = VietQR::create('MB', '0352350917')
            ->withAmount(25000)
            ->toQuickLink('compact2', 'https://qr.mydomain.vn');

        $this->assertStringStartsWith('https://qr.mydomain.vn/970422-0352350917-compact2.png', $link);
    }

    public function testLaravelIntegration(): void
    {
        $manager = new \VietQR\Laravel\VietQRManager([
            'default_bank' => '970422',
            'default_account' => '0352350917',
            'default_template' => 'compact2',
            'gateway_url' => 'https://qr.example.com',
        ]);

        $qr = $manager->generate(null, null, 100000, 'Test Laravel');
        $this->assertNotEmpty($qr);
        $this->assertTrue(VietQR::verify($qr));

        $link = $manager->quicklink(null, null, 100000, 'Test Laravel');
        $this->assertStringStartsWith('https://qr.example.com/970422-0352350917-compact2.png', $link);

        $bank = $manager->bank('MB');
        $this->assertNotNull($bank);
        $this->assertEquals('970422', $bank['bin']);
    }
}
