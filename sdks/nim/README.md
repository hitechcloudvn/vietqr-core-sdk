# VietQR SDK for Nim

Efficient, expressive systems VietQR & QuickLink SVG/PNG generation for Nim.

## Usage
```nim
import vietqr

let url = quicklink("970422", "0352350917", template = "compact2", amount = 50000, memo = "Coffee", format = "svg")
```
