# VietQR SDK for Racket

Functional VietQR, CRC16, and QuickLink SVG/PNG generation for Racket.

## Usage
```racket
#lang racket
(require "vietqr.rkt")

(quicklink "970422" "0352350917" #:template "compact2" #:amount 50000 #:memo "Coffee" #:format "svg")
```
