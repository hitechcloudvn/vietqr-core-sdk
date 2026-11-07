# VietQR SDK for Scala

Enterprise VietQR, NAPAS 247, QuickLink (SVG & PNG) and VNPay v2.1.0 HMAC-SHA512 for Scala 3 & 2.13.

## Installation (sbt)
```scala
libraryDependencies += "io.vietqr" %% "vietqr-scala" % "2.0.0"
```

## Quick Start
```scala
import io.vietqr.VietQR

// Generate EMVCo TLV Payload
val payload = VietQR.buildPayload(
  bankBin = "970422",
  account = "0352350917",
  amount = 50000,
  memo = "Ung ho sinh vien nghèo",
  accountName = "NGUYEN VAN A"
)

// Generate SVG Vector URL
val svgUrl = VietQR.quicklink(
  bankBin = "970422",
  account = "0352350917",
  template = "compact2",
  amount = 50000,
  memo = "Coffee",
  format = "svg"
)
```
