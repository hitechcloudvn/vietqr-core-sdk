# Multilingual SDK Integration Guide

The VietQR Core SDK suite offers native, zero-dependency integration libraries across 9 programming languages.

---

## 1. Rust SDK (`sdks/rust`)

Add to `Cargo.toml`:
```toml
[dependencies]
vietqr = { path = "sdks/rust" }
```

Usage:
```rust
use vietqr::{EMVCoBuilder, BankCatalog, QuickLink, Deeplink};

fn main() {
    let qr = EMVCoBuilder::new("970436", "1234567890")
        .amount(100_000)
        .memo("Order 101")
        .account_name("NGUYEN VAN A")
        .build();
    println!("EMVCo QR: {}", qr);

    let quicklink = QuickLink::new("970436", "1234567890")
        .domain("qr.yourdomain.com")
        .amount(100_000)
        .memo("Order 101")
        .template("compact2")
        .build();
    println!("QuickLink: {}", quicklink);
}
```

---

## 2. Go SDK (`sdks/golang`)

```go
package main

import (
    "fmt"
    "github.com/vietqr/vietqr-core-sdk/sdks/golang"
)

func main() {
    qr, _ := vietqr.New("970436", "1234567890").
        WithAmount(100000).
        WithMemo("Order 101").
        WithAccountName("NGUYEN VAN A").
        Build()
    fmt.Println("EMVCo QR:", qr)

    link := vietqr.NewQuickLink("970436", "1234567890").
        WithDomain("qr.yourdomain.com").
        WithAmount(100000).
        WithTemplate("compact2").
        Build()
    fmt.Println("QuickLink:", link)
}
```

---

## 3. Node.js & TypeScript SDK (`sdks/nodejs`)

```typescript
import { VietQR, QuickLink } from 'vietqr-core-sdk';

const qr = new VietQR('970436', '1234567890')
    .setAmount(100000)
    .setMemo('Order 101')
    .setAccountName('NGUYEN VAN A')
    .build();
console.log('EMVCo QR:', qr);

const link = new QuickLink('970436', '1234567890')
    .setDomain('qr.yourdomain.com')
    .setAmount(100000)
    .setTemplate('compact2')
    .build();
console.log('QuickLink:', link);
```

---

## 4. PHP SDK (`sdks/php`)

```php
<?php
require_once __DIR__ . '/vendor/autoload.php';

use VietQR\VietQR;
use VietQR\QuickLink;

$qr = (new VietQR('970436', '1234567890'))
    ->setAmount(100000)
    ->setMemo('Order 101')
    ->setAccountName('NGUYEN VAN A')
    ->build();
echo "EMVCo QR: " . $qr . "\n";

$link = (new QuickLink('970436', '1234567890'))
    ->setDomain('qr.yourdomain.com')
    ->setAmount(100000)
    ->setTemplate('compact2')
    ->build();
echo "QuickLink: " . $link . "\n";
```

---

## 5. Python SDK (`sdks/python`)

```python
from vietqr import VietQR, QuickLink

qr = (VietQR("970436", "1234567890")
      .set_amount(100000)
      .set_memo("Order 101")
      .set_account_name("NGUYEN VAN A")
      .build())
print("EMVCo QR:", qr)

link = (QuickLink("970436", "1234567890")
        .set_domain("qr.yourdomain.com")
        .set_amount(100000)
        .set_template("compact2")
        .build())
print("QuickLink:", link)
```

---

## 6. Java SDK (`sdks/java`)

```java
import io.vietqr.VietQR;
import io.vietqr.QuickLink;

public class App {
    public static void main(String[] args) {
        String qr = new VietQR("970436", "1234567890")
            .amount(100000)
            .memo("Order 101")
            .accountName("NGUYEN VAN A")
            .build();
        System.out.println("EMVCo QR: " + qr);

        String link = new QuickLink("970436", "1234567890")
            .domain("qr.yourdomain.com")
            .amount(100000)
            .template("compact2")
            .build();
        System.out.println("QuickLink: " + link);
    }
}
```

---

## 7. .NET C# SDK (`sdks/dotnet`)

```csharp
using VietQR.Core;

var qr = new VietQRBuilder("970436", "1234567890")
    .WithAmount(100000)
    .WithMemo("Order 101")
    .WithAccountName("NGUYEN VAN A")
    .Build();
Console.WriteLine($"EMVCo QR: {qr}");

var link = new QuickLink("970436", "1234567890")
    .WithDomain("qr.yourdomain.com")
    .WithAmount(100000)
    .WithTemplate("compact2")
    .Build();
Console.WriteLine($"QuickLink: {link}");
```

---

## 8. C SDK (C99) (`sdks/c`)

```c
#include "vietqr.h"
#include <stdio.h>

int main() {
    vietqr_t qr;
    vietqr_init(&qr, "970436", "1234567890");
    vietqr_set_amount(&qr, 100000);
    vietqr_set_memo(&qr, "Order 101");
    vietqr_set_account_name(&qr, "NGUYEN VAN A");

    char buffer[1024];
    vietqr_build_emvco(&qr, buffer, sizeof(buffer));
    printf("EMVCo: %s\n", buffer);

    char url[512];
    vietqr_build_quicklink(&qr, "qr.yourdomain.com", "compact2", url, sizeof(url));
    printf("QuickLink: %s\n", url);
    return 0;
}
```

---

## 9. C++ SDK (C++17) (`sdks/cpp`)

```cpp
#include "vietqr.hpp"
#include <iostream>

int main() {
    auto qr = vietqr::VietQR("970436", "1234567890")
        .amount(100000)
        .memo("Order 101")
        .account_name("NGUYEN VAN A")
        .build();
    std::cout << "EMVCo: " << qr << std::endl;

    auto img = vietqr::QuickLink("970436", "1234567890")
        .domain("qr.yourdomain.com")
        .amount(100000)
        .template_name("compact2")
        .build();
    std::cout << "Image URL: " << img << std::endl;
    return 0;
}
```

---

## 10. Card Transfer (`QRIBFTTC`) & QR Decoding / Parsing

All primary SDKs support NAPAS 247 Quick Transfer to Card Number (`QRIBFTTC`) in addition to Account Transfer (`QRIBFTTA`), as well as full EMVCo decoding:

### Node.js / TypeScript:
```typescript
import { VietQR, decodePayload, QRPay } from 'vietqr-core-sdk';

// 1. Card Transfer (QRIBFTTC)
const cardQr = new VietQR('970422', '9704229988776655')
    .setServiceType('QRIBFTTC')
    .setAmount(50000)
    .build();

// 2. Decode & Parse TLV
const decoded = decodePayload(cardQr);
console.log(decoded.bankBin);       // 970422
console.log(decoded.accountNumber); // 9704229988776655
console.log(decoded.serviceCode);   // QRIBFTTC
console.log(decoded.amount);        // 50000

// 3. Or using QRPay class
const parsed = new QRPay(cardQr);
console.log(parsed.isValid);        // true
```

### Python:
```python
from vietqr import VietQR, decode_payload, QRPay

# Card transfer
qr = VietQR("970422", "9704229988776655").set_service_type("QRIBFTTC").set_amount(50000).build()

# Decode
data = decode_payload(qr)
print(data.bank_bin, data.account_number, data.amount, data.is_card_transfer())
```

### Go:
```go
qr, _ := vietqr.New("970422", "9704229988776655").
    WithServiceType(vietqr.ServiceCard).
    WithAmount(50000).
    Build()

decoded, err := vietqr.DecodePayload(qr)
fmt.Println(decoded.BankBin, decoded.AccountNumber, decoded.Amount)
```

### PHP:
```php
use VietQR\VietQR;
use VietQR\EMVCo;

$qr = (new VietQR('970422', '9704229988776655'))
    ->setServiceType(VietQR::SERVICE_CARD)
    ->setAmount(50000)
    ->build();

$data = EMVCo::decode($qr);
echo $data['bank_bin'] . ' - ' . $data['account_number'] . ' - ' . $data['amount'];
```

### Rust:
```rust
use vietqr::{EMVCoBuilder, decode_payload};

let qr = EMVCoBuilder::new("970422", "9704229988776655")
    .service_type("QRIBFTTC")
    .amount(50_000)
    .build();

let decoded = decode_payload(&qr).unwrap();
println!("{} - {} - {:?}", decoded.bank_bin, decoded.account_number, decoded.amount);
```

### .NET C#:
```csharp
using VietQR.Core;

var qr = new VietQRBuilder("970422", "9704229988776655")
    .WithServiceType("QRIBFTTC")
    .WithAmount(50000)
    .Build();

var decoded = VietQRBuilder.Decode(qr);
Console.WriteLine($"{decoded.BankBin} - {decoded.AccountNumber} - {decoded.Amount}");
```

