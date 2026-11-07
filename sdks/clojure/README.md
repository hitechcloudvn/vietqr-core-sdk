# VietQR SDK for Clojure

Fast functional VietQR, NAPAS 247, QuickLink SVG/PNG generation for Clojure & ClojureScript.

## Usage
```clojure
(require '[vietqr.core :as qr])

(qr/quicklink {:bank-bin "970422"
               :account "0352350917"
               :template "compact2"
               :amount 50000
               :memo "Coffee"
               :format "svg"})
;; => "/image/970422-0352350917-compact2.svg?amount=50000&addInfo=Coffee"
```
