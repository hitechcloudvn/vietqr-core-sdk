# VietQR SDK for Haskell

Pure functional VietQR, NAPAS 247, and QuickLink SVG/PNG generation for Haskell.

## Usage
```haskell
import VietQR

-- Generate Quicklink SVG
let url = quicklink "/image" "970422" "0352350917" "compact2" 50000 "Coffee" "svg"
```
