class BankItem {
  final String bin;
  final String code;
  final String shortName;
  final String name;

  const BankItem({
    required this.bin,
    required this.code,
    required this.shortName,
    required this.name,
  });
}

class BankCatalog {
  static const List<BankItem> banks = [
    BankItem(bin: "970436", code: "VCB", shortName: "Vietcombank", name: "Ngoại thương Việt Nam"),
    BankItem(bin: "970415", code: "ICB", shortName: "VietinBank", name: "Công thương Việt Nam"),
    BankItem(bin: "970418", code: "BIDV", shortName: "BIDV", name: "Đầu tư và Phát triển Việt Nam"),
    BankItem(bin: "970405", code: "VBA", shortName: "Agribank", name: "Nông nghiệp & Phát triển Nông thôn"),
    BankItem(bin: "970422", code: "MB", shortName: "MBBank", name: "Quân Đội"),
    BankItem(bin: "970407", code: "TCB", shortName: "Techcombank", name: "Kỹ thương Việt Nam"),
    BankItem(bin: "970416", code: "ACB", shortName: "ACB", name: "Á Châu"),
    BankItem(bin: "970432", code: "VPB", shortName: "VPBank", name: "Việt Nam Thịnh Vượng"),
    BankItem(bin: "970423", code: "TPB", shortName: "TPBank", name: "Tiên Phong"),
    BankItem(bin: "970437", code: "HDB", shortName: "HDBank", name: "Phát triển TP.HCM"),
    BankItem(bin: "970403", code: "STB", shortName: "Sacombank", name: "Sài Gòn Thương Tín"),
    BankItem(bin: "970441", code: "VIB", shortName: "VIB", name: "Quốc tế"),
    BankItem(bin: "970443", code: "SHB", shortName: "SHB", name: "Sài Gòn - Hà Nội"),
    BankItem(bin: "970426", code: "MSB", shortName: "MSB", name: "Hàng Hải"),
    BankItem(bin: "970440", code: "SEAB", shortName: "SeABank", name: "Đông Nam Á"),
    BankItem(bin: "970448", code: "OCB", shortName: "OCB", name: "Phương Đông"),
    BankItem(bin: "970449", code: "LPB", shortName: "LPBank", name: "Lộc Phát Việt Nam"),
    BankItem(bin: "970428", code: "NAB", shortName: "NamABank", name: "Nam Á"),
    BankItem(bin: "970425", code: "ABB", shortName: "ABBank", name: "An Bình"),
    BankItem(bin: "970431", code: "EIB", shortName: "Eximbank", name: "Xuất Nhập khẩu"),
    BankItem(bin: "970454", code: "VCCB", shortName: "BVBank", name: "Bản Việt"),
    BankItem(bin: "963388", code: "TIMO", shortName: "Timo", name: "Timo by BVBank"),
    BankItem(bin: "546034", code: "CAKE", shortName: "CAKE", name: "CAKE by VPBank"),
    BankItem(bin: "971025", code: "MOMO", shortName: "MoMo", name: "Ví MoMo"),
    BankItem(bin: "971101", code: "ZALOPAY", shortName: "ZaloPay", name: "Ví ZaloPay"),
    BankItem(bin: "971036", code: "AIRPAY", shortName: "ShopeePay", name: "Ví ShopeePay"),
    BankItem(bin: "971011", code: "VNPAY", shortName: "VNPay", name: "Ví VNPAY"),
  ];

  static BankItem? find(String query) {
    final q = query.trim().toUpperCase();
    for (var b in banks) {
      if (b.bin == q || b.code.toUpperCase() == q || b.shortName.toUpperCase() == q) {
        return b;
      }
    }
    return null;
  }
}
