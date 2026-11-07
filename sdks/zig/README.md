# VietQR SDK for Zig

Zero-allocation & safe systems VietQR, CRC16-CCITT and QuickLink generator for Zig 0.11+.

## Usage
```zig
const vietqr = @import("vietqr.zig");

const crc = vietqr.crc16("00020101021238570010A00000072701270006970422011303523509170208QRIBFTTA53037045405500005802VN6304");
```
