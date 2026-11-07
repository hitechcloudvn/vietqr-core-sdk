import Foundation

public struct BankRecord {
    public let bin: String
    public let code: String
    public let shortName: String
    public let name: String

    public init(bin: String, code: String, shortName: String, name: String) {
        self.bin = bin
        self.code = code
        self.shortName = shortName
        self.name = name
    }
}

public struct BankCatalog {
    public static let banks: [BankRecord] = [
        BankRecord(bin: "970436", code: "VCB", shortName: "Vietcombank", name: "Ngoại thương Việt Nam"),
        BankRecord(bin: "970415", code: "ICB", shortName: "VietinBank", name: "Công thương Việt Nam"),
        BankRecord(bin: "970418", code: "BIDV", shortName: "BIDV", name: "Đầu tư và Phát triển Việt Nam"),
        BankRecord(bin: "970405", code: "VBA", shortName: "Agribank", name: "Nông nghiệp & Phát triển Nông thôn"),
        BankRecord(bin: "970422", code: "MB", shortName: "MBBank", name: "Quân Đội"),
        BankRecord(bin: "970407", code: "TCB", shortName: "Techcombank", name: "Kỹ thương Việt Nam"),
        BankRecord(bin: "970416", code: "ACB", shortName: "ACB", name: "Á Châu"),
        BankRecord(bin: "970432", code: "VPB", shortName: "VPBank", name: "Việt Nam Thịnh Vượng"),
        BankRecord(bin: "970423", code: "TPB", shortName: "TPBank", name: "Tiên Phong"),
        BankRecord(bin: "970437", code: "HDB", shortName: "HDBank", name: "Phát triển TP.HCM"),
        BankRecord(bin: "970403", code: "STB", shortName: "Sacombank", name: "Sài Gòn Thương Tín"),
        BankRecord(bin: "970441", code: "VIB", shortName: "VIB", name: "Quốc tế"),
        BankRecord(bin: "970443", code: "SHB", shortName: "SHB", name: "Sài Gòn - Hà Nội"),
        BankRecord(bin: "970426", code: "MSB", shortName: "MSB", name: "Hàng Hải"),
        BankRecord(bin: "970440", code: "SEAB", shortName: "SeABank", name: "Đông Nam Á"),
        BankRecord(bin: "970448", code: "OCB", shortName: "OCB", name: "Phương Đông"),
        BankRecord(bin: "970449", code: "LPB", shortName: "LPBank", name: "Lộc Phát Việt Nam"),
        BankRecord(bin: "970428", code: "NAB", shortName: "NamABank", name: "Nam Á"),
        BankRecord(bin: "970425", code: "ABB", shortName: "ABBank", name: "An Bình"),
        BankRecord(bin: "970431", code: "EIB", shortName: "Eximbank", name: "Xuất Nhập khẩu"),
        BankRecord(bin: "970454", code: "VCCB", shortName: "BVBank", name: "Bản Việt"),
        BankRecord(bin: "963388", code: "TIMO", shortName: "Timo", name: "Timo by BVBank"),
        BankRecord(bin: "546034", code: "CAKE", shortName: "CAKE", name: "CAKE by VPBank"),
        BankRecord(bin: "971025", code: "MOMO", shortName: "MoMo", name: "Ví MoMo"),
        BankRecord(bin: "971101", code: "ZALOPAY", shortName: "ZaloPay", name: "Ví ZaloPay"),
        BankRecord(bin: "971036", code: "AIRPAY", shortName: "ShopeePay", name: "Ví ShopeePay"),
        BankRecord(bin: "971011", code: "VNPAY", shortName: "VNPay", name: "Ví VNPAY")
    ]

    public static func find(_ query: String) -> BankRecord? {
        let q = query.trimmingCharacters(in: .whitespacesAndNewlines).uppercased()
        return banks.first { $0.bin == q || $0.code.uppercased() == q || $0.shortName.uppercased() == q }
    }
}
