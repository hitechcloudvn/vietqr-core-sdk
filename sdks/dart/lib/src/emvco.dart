/// CRC16-CCITT False and EMVCo TLV specification implementation for Dart
class EMVCo {
  static const String napasGuid = "A000000727";
  static const String vnpayGuid = "A000000775";
  static const String currencyVnd = "704";
  static const String countryVn = "VN";
  static const String serviceAccount = "QRIBFTTA";
  static const String serviceCard = "QRIBFTTC";

  /// Calculate CRC16-CCITT False (Poly: 0x1021, Init: 0xFFFF, No reflection)
  static int crc16(String input) {
    final bytes = input.codeUnits;
    int crc = 0xFFFF;
    for (int b in bytes) {
      crc ^= (b & 0xFF) << 8;
      for (int i = 0; i < 8; i++) {
        if ((crc & 0x8000) != 0) {
          crc = ((crc << 1) ^ 0x1021) & 0xFFFF;
        } else {
          crc = (crc << 1) & 0xFFFF;
        }
      }
    }
    return crc & 0xFFFF;
  }

  /// Generate 4-character uppercase hex CRC
  static String generateCrc(String content) {
    final code = crc16(content).toRadixString(16).toUpperCase().padLeft(4, '0');
    return code;
  }

  /// Verify CRC16 of a complete EMVCo payload string
  static bool verifyCrc(String payload) {
    if (payload.length < 8) return false;
    final prefix = payload.substring(0, payload.length - 4);
    final expected = payload.substring(payload.length - 4).toUpperCase();
    return generateCrc(prefix) == expected;
  }

  /// Format a single TLV tag: ID (2 chars) + Length (2 chars) + Value
  static String formatTlv(String tag, String? value) {
    if (value == null || value.isEmpty) return "";
    final len = value.length.toString().padLeft(2, '0');
    return "$tag$len$value";
  }

  /// Strip Vietnamese diacritics and convert to ASCII
  static String removeDiacritics(String text) {
    var s = text;
    const aChars = "áàảãạăắằẳẵặâấầẩẫậÁÀẢÃẠĂẮẰẲẴẶÂẤẦẨẪẬ";
    for (int i = 0; i < aChars.length; i++) {
      s = s.replaceAll(aChars[i], i < 17 ? 'a' : 'A');
    }
    const dChars = "đĐ";
    s = s.replaceAll('đ', 'd').replaceAll('Đ', 'D');
    const eChars = "éèẻẽẹêếềểễệÉÈẺẼẸÊẾỀỂỄỆ";
    for (int i = 0; i < eChars.length; i++) {
      s = s.replaceAll(eChars[i], i < 11 ? 'e' : 'E');
    }
    const iChars = "íìỉĩịÍÌỈĨỊ";
    for (int i = 0; i < iChars.length; i++) {
      s = s.replaceAll(iChars[i], i < 5 ? 'i' : 'I');
    }
    const oChars = "óòỏõọôốồổỗộơớờởỡợÓÒỎÕỌÔỐỒỔỖỘƠỚỜỞỠỢ";
    for (int i = 0; i < oChars.length; i++) {
      s = s.replaceAll(oChars[i], i < 17 ? 'o' : 'O');
    }
    const uChars = "úùủũụưứừửữựÚÙỦŨỤƯỨỪỬỮỰ";
    for (int i = 0; i < uChars.length; i++) {
      s = s.replaceAll(uChars[i], i < 11 ? 'u' : 'U');
    }
    const yChars = "ýỳỷỹỵÝỲỶỸỴ";
    for (int i = 0; i < yChars.length; i++) {
      s = s.replaceAll(yChars[i], i < 5 ? 'y' : 'Y');
    }
    return s;
  }

  /// Clean account number (alphanumeric only)
  static String sanitizeAccount(String account) {
    return account.replaceAll(RegExp(r'[^a-zA-Z0-9]'), '');
  }

  /// Clean memo/purpose (max 50 chars, ASCII)
  static String sanitizeMemo(String memo) {
    var clean = removeDiacritics(memo.trim());
    clean = clean.replaceAll(RegExp(r'[^a-zA-Z0-9 \-_.]'), '');
    if (clean.length > 50) {
      clean = clean.substring(0, 50);
    }
    return clean;
  }

  /// Clean beneficiary account name (uppercase ASCII, max 25 chars)
  static String sanitizeName(String name) {
    var clean = removeDiacritics(name.trim()).toUpperCase();
    clean = clean.replaceAll(RegExp(r'[^A-Z0-9 ]'), '');
    if (clean.length > 25) {
      clean = clean.substring(0, 25);
    }
    return clean;
  }
}
