library vietqr;

export 'src/emvco.dart';
export 'src/vnpay.dart';
export 'src/deeplink.dart';
export 'src/quicklink.dart';
export 'src/banks.dart';

import 'src/emvco.dart';

/// Main VietQR Builder
class VietQR {
  String bank;
  String account;
  int amount = 0;
  String memo = "";
  String accountName = "";
  String service = EMVCo.serviceAccount;
  String initMethod = "";

  VietQR(this.bank, this.account);

  VietQR setAmount(int amt) {
    amount = amt;
    return this;
  }

  VietQR setMemo(String note) {
    memo = note;
    return this;
  }

  VietQR setAccountName(String name) {
    accountName = name;
    return this;
  }

  VietQR setService(String srv) {
    service = srv;
    return this;
  }

  VietQR setInitMethod(String method) {
    initMethod = method;
    return this;
  }

  /// Build complete EMVCo payload string
  String build() {
    final sb = StringBuffer();

    // 00: Version
    sb.write(EMVCo.formatTlv("00", "01"));

    // 01: Initiation method
    final method = initMethod.isNotEmpty ? initMethod : (amount > 0 ? "12" : "11");
    sb.write(EMVCo.formatTlv("01", method));

    // 38: VietQR Merchant Account Info
    final consumerData = StringBuffer();
    consumerData.write(EMVCo.formatTlv("00", bank));
    consumerData.write(EMVCo.formatTlv("01", EMVCo.sanitizeAccount(account)));

    final providerData = StringBuffer();
    providerData.write(EMVCo.formatTlv("00", EMVCo.napasGuid));
    providerData.write(EMVCo.formatTlv("01", consumerData.toString()));
    providerData.write(EMVCo.formatTlv("02", service));

    sb.write(EMVCo.formatTlv("38", providerData.toString()));

    // 53: Currency (704 = VND)
    sb.write(EMVCo.formatTlv("53", EMVCo.currencyVnd));

    // 54: Amount
    if (amount > 0) {
      sb.write(EMVCo.formatTlv("54", amount.toString()));
    }

    // 58: Country Code
    sb.write(EMVCo.formatTlv("58", EMVCo.countryVn));

    // 59: Merchant Name
    if (accountName.isNotEmpty) {
      sb.write(EMVCo.formatTlv("59", EMVCo.sanitizeName(accountName)));
    }

    // 62: Additional Data (08 = Purpose/Memo)
    if (memo.isNotEmpty) {
      final cleanMemo = EMVCo.sanitizeMemo(memo);
      final addData = EMVCo.formatTlv("08", cleanMemo);
      sb.write(EMVCo.formatTlv("62", addData));
    }

    // 63: CRC prefix
    final raw = "${sb.toString()}6304";
    final crc = EMVCo.generateCrc(raw);
    return "$raw$crc";
  }

  /// Create a MoMo P2P payment QR with secret reference code
  static VietQR createMoMoQR(String accountNumber, {String reference = "MOMOW2W12345678", int amount = 0}) {
    final qr = VietQR("971025", accountNumber);
    qr.setAmount(amount);
    return qr;
  }

  /// Create a ZaloPay P2P payment QR
  static VietQR createZaloPayQR(String accountNumber, {int amount = 0}) {
    final qr = VietQR("970454", accountNumber);
    qr.setAmount(amount);
    return qr;
  }
}
