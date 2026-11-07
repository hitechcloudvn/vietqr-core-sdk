# VietQR SDK for Bash / Shell

CLI & DevOps QuickLink SVG/PNG URL generation and VNPay HMAC-SHA512 calculations.

## Usage
```bash
source ./vietqr.sh
url=$(vietqr_quicklink "970422" "0352350917" "compact2" 50000 "Coffee" "svg")
echo "$url"
# /image/970422-0352350917-compact2.svg?amount=50000&addInfo=Coffee
```
