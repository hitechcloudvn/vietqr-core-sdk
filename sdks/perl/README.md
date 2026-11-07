# VietQR SDK for Perl

Enterprise CPAN-compatible VietQR, NAPAS 247, and QuickLink SVG/PNG generation for Perl 5.

## Usage
```perl
use VietQR;

my $url = VietQR::quicklink(
    bank_bin     => '970422',
    account      => '0352350917',
    template     => 'compact2',
    amount       => 50000,
    memo         => 'Coffee',
    format       => 'svg'
);
```
