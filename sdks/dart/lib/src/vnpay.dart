import 'emvco.dart';

/// VNPay-QR Merchant QR Code Builder & Parser
class VNPayQR {
  String merchantId;
  String merchantName;
  String? store;
  String? terminal;
  int? amount;
  String? billNumber;
  String? mobileNumber;
  String? loyaltyNumber;
  String? reference;
  String? customerLabel;
  String? purpose;

  VNPayQR({
    required this.merchantId,
    required this.merchantName,
    this.store,
    this.terminal,
    this.amount,
    this.billNumber,
    this.mobileNumber,
    this.loyaltyNumber,
    this.reference,
    this.customerLabel,
    this.purpose,
  });

  /// Build complete VNPay-QR EMVCo string
  String build() {
    final sb = StringBuffer();

    // 00: Version
    sb.write(EMVCo.formatTlv("00", "01"));

    // 01: Initiation method (11 static, 12 dynamic)
    sb.write(EMVCo.formatTlv("01", (amount != null && amount! > 0) ? "12" : "11"));

    // 26: VNPay Merchant Account Info
    final providerInfo = StringBuffer();
    providerInfo.write(EMVCo.formatTlv("00", EMVCo.vnpayGuid));
    providerInfo.write(EMVCo.formatTlv("01", merchantId));
    sb.write(EMVCo.formatTlv("26", providerInfo.toString()));

    // 53: Currency (704 = VND)
    sb.write(EMVCo.formatTlv("53", EMVCo.currencyVnd));

    // 54: Amount
    if (amount != null && amount! > 0) {
      sb.write(EMVCo.formatTlv("54", amount.toString()));
    }

    // 58: Country Code
    sb.write(EMVCo.formatTlv("58", EMVCo.countryVn));

    // 59: Merchant Name
    if (merchantName.isNotEmpty) {
      sb.write(EMVCo.formatTlv("59", EMVCo.sanitizeName(merchantName)));
    }

    // 62: Additional Data Field Template
    final addData = StringBuffer();
    if (billNumber != null && billNumber!.isNotEmpty) {
      addData.write(EMVCo.formatTlv("01", billNumber));
    }
    if (mobileNumber != null && mobileNumber!.isNotEmpty) {
      addData.write(EMVCo.formatTlv("02", mobileNumber));
    }
    if (store != null && store!.isNotEmpty) {
      addData.write(EMVCo.formatTlv("03", EMVCo.removeDiacritics(store!)));
    }
    if (loyaltyNumber != null && loyaltyNumber!.isNotEmpty) {
      addData.write(EMVCo.formatTlv("04", loyaltyNumber));
    }
    if (reference != null && reference!.isNotEmpty) {
      addData.write(EMVCo.formatTlv("05", reference));
    }
    if (customerLabel != null && customerLabel!.isNotEmpty) {
      addData.write(EMVCo.formatTlv("06", customerLabel));
    }
    if (terminal != null && terminal!.isNotEmpty) {
      addData.write(EMVCo.formatTlv("07", terminal));
    }
    if (purpose != null && purpose!.isNotEmpty) {
      addData.write(EMVCo.formatTlv("08", EMVCo.sanitizeMemo(purpose!)));
    }

    if (addData.isNotEmpty) {
      sb.write(EMVCo.formatTlv("62", addData.toString()));
    }

    // 63: CRC prefix
    final raw = "${sb.toString()}6304";
    final crc = EMVCo.generateCrc(raw);
    return "$raw$crc";
  }
}
