# VietQR SDK for Julia

High-performance numerical and banking VietQR generation in pure Julia.

## Usage
```julia
using VietQR

url = quicklink("970422", "0352350917", template="compact2", amount=50000, memo="Coffee", format="svg")
```
