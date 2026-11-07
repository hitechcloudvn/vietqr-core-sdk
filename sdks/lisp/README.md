# VietQR SDK for Common Lisp

ANSI Common Lisp library for VietQR, CRC16 calculation, and QuickLink SVG/PNG generation.

## Usage
```lisp
(ql:quickload :vietqr)
(vietqr:quicklink "970422" "0352350917" :template "compact2" :amount 50000 :memo "Coffee" :format "svg")
```
