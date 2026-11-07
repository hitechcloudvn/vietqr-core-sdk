# VietQR SDK for D (Dlang)

Native VietQR, CRC16, and QuickLink SVG/PNG generation for Dlang.

## Usage
```d
import vietqr;

string url = quicklink("970422", "0352350917", "compact2", 50000, "Coffee", "/image", "svg");
```
