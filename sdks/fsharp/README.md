# VietQR SDK for F#

Functional VietQR, NAPAS 247, and QuickLink SVG/PNG generation for F# (.NET 8/9, .NET Standard 2.0).

## Usage
```fsharp
open VietQR.FSharp

let svgUrl = Core.quicklink "970422" "0352350917" "compact2" 50000L "Cafe" "svg" "/image"
```
