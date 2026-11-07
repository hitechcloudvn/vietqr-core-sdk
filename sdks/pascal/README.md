# VietQR SDK for Delphi & Free Pascal (Lazarus)

VietQR EMVCo TLV encoding, CRC16 calculation, and QuickLink SVG/PNG generation for Delphi (VCL/FMX) and Free Pascal.

## Usage
```pascal
uses VietQR;

var
  Url: string;
begin
  Url := VietQRQuickLink('970422', '0352350917', 'compact2', 50000, 'Coffee', '/image', 'svg');
end;
```
