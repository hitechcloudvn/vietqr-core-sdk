# VietQR SDK for Crystal

Fast, typed, Ruby-like VietQR and QuickLink SVG/PNG generation for Crystal.

## Usage
```crystal
require "./src/vietqr"

url = VietQR.quicklink("970422", "0352350917", template: "compact2", amount: 50000, memo: "Coffee", format: "svg")
```
