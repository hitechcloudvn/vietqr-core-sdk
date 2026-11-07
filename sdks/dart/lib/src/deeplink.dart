import 'emvco.dart';

class BankAppInfo {
  final String appId;
  final String appName;
  final String bankCode;
  final String bin;
  final String iosScheme;
  final String androidScheme;
  final String androidPackage;
  final String androidIntentHost;
  final String appStoreId;
  final bool autofill;
  final bool supportVietQR;
  final bool supportVNPayQR;

  const BankAppInfo({
    required this.appId,
    required this.appName,
    required this.bankCode,
    required this.bin,
    required this.iosScheme,
    required this.androidScheme,
    required this.androidPackage,
    required this.androidIntentHost,
    required this.appStoreId,
    required this.autofill,
    this.supportVietQR = true,
    this.supportVNPayQR = false,
  });
}

class Deeplink {
  String bank;
  String account;
  int amount = 0;
  String memo = "";
  String accountName = "";
  String domain = "localhost:8080";
  String scheme = "https";

  Deeplink(this.bank, this.account);

  Deeplink setAmount(int amt) {
    amount = amt;
    return this;
  }

  Deeplink setMemo(String note) {
    memo = note;
    return this;
  }

  Deeplink setAccountName(String name) {
    accountName = name;
    return this;
  }

  Deeplink setDomain(String dom) {
    domain = dom;
    return this;
  }

  Deeplink setScheme(String sch) {
    scheme = sch;
    return this;
  }

  /// Generate self-hosted Web Pay Hub URL
  String buildWebHub() {
    final cleanAcc = EMVCo.sanitizeAccount(account);
    final params = <String>[
      'bin=${Uri.encodeComponent(bank)}',
      'acc=${Uri.encodeComponent(cleanAcc)}',
    ];
    if (amount > 0) {
      params.add('amount=$amount');
    }
    if (memo.isNotEmpty) {
      params.add('desc=${Uri.encodeComponent(EMVCo.sanitizeMemo(memo))}');
    }
    if (accountName.isNotEmpty) {
      params.add('name=${Uri.encodeComponent(EMVCo.sanitizeName(accountName))}');
    }

    final dom = domain.replaceAll(RegExp(r'/+$'), '');
    return "$scheme://$dom/qr/pay?${params.join('&')}";
  }

  /// Generate direct iOS URL Scheme for a specific bank app
  String buildIosScheme(BankAppInfo app) {
    final cleanAcc = EMVCo.sanitizeAccount(account);
    final query = 'ba=${Uri.encodeComponent('$cleanAcc@$bank')}&am=$amount&tn=${Uri.encodeComponent(EMVCo.sanitizeMemo(memo))}';
    return "${app.iosScheme}?$query";
  }

  /// Generate Android Intent URI with automatic browser fallback
  String buildAndroidIntent(BankAppInfo app, [String? fallbackUrl]) {
    final fb = fallbackUrl ?? buildWebHub();
    final host = app.androidIntentHost;
    final sch = app.androidScheme;
    final pkg = app.androidPackage;
    final fbEncoded = Uri.encodeComponent(fb);
    return "intent://$host#Intent;scheme=$sch;package=$pkg;S.browser_fallback_url=$fbEncoded;end";
  }
}
