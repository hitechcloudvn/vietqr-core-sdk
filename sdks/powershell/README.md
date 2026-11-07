# VietQR Module for PowerShell

Native PowerShell 5.1 / 7+ module for generating VietQR QuickLinks (SVG/PNG) and EMVCo CRC16 verification.

## Usage
```powershell
Import-Module ./VietQR.psd1

$svgUrl = New-VietQrQuickLink -BankBin "970422" -Account "0352350917" -Template "compact2" -Amount 50000 -Memo "Coffee" -Format "svg"
# /image/970422-0352350917-compact2.svg?amount=50000&addInfo=Coffee
```
