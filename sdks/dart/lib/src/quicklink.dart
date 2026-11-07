import 'emvco.dart';

/// QuickLink URL generator for self-hosted VietQR image rendering
class QuickLink {
  String bank;
  String account;
  int amount = 0;
  String memo = "";
  String accountName = "";
  String template = "compact2";
  String format = "png";
  String domain = "localhost:8080";
  String scheme = "https";

  QuickLink(this.bank, this.account);

  QuickLink setAmount(int amt) {
    amount = amt;
    return this;
  }

  QuickLink setFormat(String fmt) {
    format = fmt.toLowerCase() == "svg" ? "svg" : "png";
    return this;
  }

  QuickLink setMemo(String note) {
    memo = note;
    return this;
  }

  QuickLink setAccountName(String name) {
    accountName = name;
    return this;
  }

  QuickLink setTemplate(String tmpl) {
    template = tmpl;
    return this;
  }

  QuickLink setDomain(String dom) {
    domain = dom;
    return this;
  }

  QuickLink setScheme(String sch) {
    scheme = sch;
    return this;
  }

  /// Generate self-hosted image URL: https://{domain}/image/{bin}-{acc}-{template}.(png|svg)
  String build() {
    final cleanAcc = EMVCo.sanitizeAccount(account);
    final dom = domain.replaceAll(RegExp(r'/+$'), '');
    final ext = format == "svg" ? ".svg" : ".png";
    final slug = "$bank-$cleanAcc-$template$ext";

    final queryParams = <String>[];
    if (amount > 0) {
      queryParams.add("amount=$amount");
    }
    if (memo.isNotEmpty) {
      final cleanMemo = EMVCo.sanitizeMemo(memo);
      queryParams.add("addInfo=${Uri.encodeComponent(cleanMemo)}");
    }
    if (accountName.isNotEmpty) {
      final cleanName = EMVCo.sanitizeName(accountName);
      queryParams.add("accountName=${Uri.encodeComponent(cleanName)}");
    }

    final query = queryParams.isNotEmpty ? "?${queryParams.join('&')}" : "";
    return "$scheme://$dom/image/$slug$query";
  }

  String buildSvg() {
    setFormat("svg");
    return build();
  }

  String buildPng() {
    setFormat("png");
    return build();
  }
}
