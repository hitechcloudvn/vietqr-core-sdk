# VietQR PHP & Laravel SDK

Enterprise-grade PHP 7.4 / 8.x SDK and Laravel Package for VietQR (NAPAS 247 & EMVCo).

## Installation

```bash
composer require vietqr/core-sdk
```

---

## 🚀 Laravel Integration

### 1. Auto-Discovery
Laravel 8, 9, 10, 11+ automatically registers the `VietQRServiceProvider` and `VietQR` facade.

### 2. Publish Configuration
```bash
php artisan vendor:publish --tag=vietqr-config
```
This generates `config/vietqr.php`:
```php
return [
    'default_bank'         => env('VIETQR_DEFAULT_BANK', '970422'),
    'default_account'      => env('VIETQR_DEFAULT_ACCOUNT', '0352350917'),
    'default_account_name' => env('VIETQR_DEFAULT_ACCOUNT_NAME', 'NGUYEN VAN A'),
    'default_template'     => env('VIETQR_DEFAULT_TEMPLATE', 'compact2'),
    'gateway_url'          => env('VIETQR_GATEWAY_URL', 'https://qr.yourdomain.com'),
];
```

### 3. Usage in Controller
```php
use VietQR\Laravel\Facades\VietQR;

class PaymentController extends Controller
{
    public function checkout(Request $request)
    {
        // 1. Generate standard EMVCo VietQR string
        $qrPayload = VietQR::generate(
            bank: '970422',
            account: '0352350917',
            amount: 150000,
            memo: 'ORDER 10023'
        );

        // 2. Generate self-hosted QuickLink image URL
        $quicklinkUrl = VietQR::quicklink(
            amount: 150000,
            memo: 'ORDER 10023'
        );

        // 3. Generate 44+ mobile banking deeplinks
        $deeplinks = VietQR::deeplink('970422', '0352350917', 150000, 'ORDER 10023')->getAll();

        return view('checkout', compact('qrPayload', 'quicklinkUrl', 'deeplinks'));
    }
}
```

### 4. Blade Directives
```blade
{{-- Render QuickLink image URL directly in your Blade view --}}
<img src="@vietqr('970422', '0352350917', 50000, 'Ung ho')" alt="VietQR" />
```

---

## 🐘 Native PHP Usage

```php
use VietQR\VietQR;
use VietQR\QuickLink;
use VietQR\BankCatalog;

// 1. Build EMVCo TLV Payload
$qr = VietQR::create('970422', '0352350917')
    ->withAmount(100000)
    ->withMemo('THANH TOAN DON HANG')
    ->withAccountName('NGUYEN VAN A');

$payload = $qr->build();

// 2. QuickLink image on private self-hosted Gateway
$imageUrl = QuickLink::create('MB', '0352350917')
    ->setAmount(100000)
    ->setMemo('INV123')
    ->setTemplate('compact2')
    ->setDomain('https://qr.yourdomain.com')
    ->toUrl();
```
