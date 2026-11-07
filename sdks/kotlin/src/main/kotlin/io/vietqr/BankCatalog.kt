package io.vietqr

data class BankRecord(
    val bin: String,
    val code: String,
    val shortName: String,
    val name: String
)

object BankCatalog {
    val banks = listOf(
        BankRecord("970436", "VCB", "Vietcombank", "Ngoại thương Việt Nam"),
        BankRecord("970415", "ICB", "VietinBank", "Công thương Việt Nam"),
        BankRecord("970418", "BIDV", "BIDV", "Đầu tư và Phát triển Việt Nam"),
        BankRecord("970405", "VBA", "Agribank", "Nông nghiệp & Phát triển Nông thôn"),
        BankRecord("970422", "MB", "MBBank", "Quân Đội"),
        BankRecord("970407", "TCB", "Techcombank", "Kỹ thương Việt Nam"),
        BankRecord("970416", "ACB", "ACB", "Á Châu"),
        BankRecord("970432", "VPB", "VPBank", "Việt Nam Thịnh Vượng"),
        BankRecord("970423", "TPB", "TPBank", "Tiên Phong"),
        BankRecord("970437", "HDB", "HDBank", "Phát triển TP.HCM"),
        BankRecord("970403", "STB", "Sacombank", "Sài Gòn Thương Tín"),
        BankRecord("970441", "VIB", "VIB", "Quốc tế"),
        BankRecord("970443", "SHB", "SHB", "Sài Gòn - Hà Nội"),
        BankRecord("970426", "MSB", "MSB", "Hàng Hải"),
        BankRecord("970440", "SEAB", "SeABank", "Đông Nam Á"),
        BankRecord("970448", "OCB", "OCB", "Phương Đông"),
        BankRecord("970449", "LPB", "LPBank", "Lộc Phát Việt Nam"),
        BankRecord("970428", "NAB", "NamABank", "Nam Á"),
        BankRecord("970425", "ABB", "ABBank", "An Bình"),
        BankRecord("970431", "EIB", "Eximbank", "Xuất Nhập khẩu"),
        BankRecord("970454", "VCCB", "BVBank", "Bản Việt"),
        BankRecord("963388", "TIMO", "Timo", "Timo by BVBank"),
        BankRecord("546034", "CAKE", "CAKE", "CAKE by VPBank"),
        BankRecord("971025", "MOMO", "MoMo", "Ví MoMo"),
        BankRecord("971101", "ZALOPAY", "ZaloPay", "Ví ZaloPay"),
        BankRecord("971036", "AIRPAY", "ShopeePay", "Ví ShopeePay"),
        BankRecord("971011", "VNPAY", "VNPay", "Ví VNPAY")
    )

    fun find(query: String): BankRecord? {
        val q = query.trim().uppercase()
        return banks.find { it.bin == q || it.code.uppercase() == q || it.shortName.uppercase() == q }
    }
}
