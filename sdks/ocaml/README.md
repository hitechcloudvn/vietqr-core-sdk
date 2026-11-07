# VietQR SDK for OCaml

OCaml module for VietQR, EMVCo TLV encoding, CRC16, and QuickLink SVG/PNG generation.

## Usage
```ocaml
open Vietqr

let url = quicklink ~format:"svg" ~amount:50000 ~memo:"Coffee" "970422" "0352350917"
```
