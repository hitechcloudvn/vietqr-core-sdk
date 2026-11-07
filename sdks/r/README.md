# VietQR SDK for R

VietQR, NAPAS 247, and QuickLink SVG/PNG generation for R data science applications, Shiny dashboards, and reports.

## Usage
```r
source("R/vietqr.R")

# Generate SVG vector URL
url <- vietqr_quicklink("970422", "0352350917", template = "compact2", amount = 50000, memo = "Coffee", format = "svg")
```
