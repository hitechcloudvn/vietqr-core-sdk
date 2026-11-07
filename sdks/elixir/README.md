# VietQR SDK for Elixir & Phoenix

Official VietQR, NAPAS 247, and VNPay v2.1.0 HMAC-SHA512 SDK for Elixir and Phoenix Framework.

## Installation (mix.exs)
```elixir
def deps do
  [
    {:vietqr, "~> 2.0.0"}
  ]
end
```

## Quick Start
```elixir
# QuickLink SVG
url = VietQR.quicklink("970422", "0352350917",
  template: "compact2",
  amount: 50000,
  memo: "Don hang 101",
  format: "svg"
)
```
