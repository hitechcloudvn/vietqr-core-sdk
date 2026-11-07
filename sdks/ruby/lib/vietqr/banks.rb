# frozen_string_literal: true

module VietQR
  class BankCatalog
    BANKS = [
      { bin: "970436", code: "VCB", short_name: "Vietcombank", name: "Ngoại thương Việt Nam" },
      { bin: "970415", code: "ICB", short_name: "VietinBank", name: "Công thương Việt Nam" },
      { bin: "970418", code: "BIDV", short_name: "BIDV", name: "Đầu tư và Phát triển Việt Nam" },
      { bin: "970405", code: "VBA", short_name: "Agribank", name: "Nông nghiệp & Phát triển Nông thôn" },
      { bin: "970422", code: "MB", short_name: "MBBank", name: "Quân Đội" },
      { bin: "970407", code: "TCB", short_name: "Techcombank", name: "Kỹ thương Việt Nam" },
      { bin: "970416", code: "ACB", short_name: "ACB", name: "Á Châu" },
      { bin: "970432", code: "VPB", short_name: "VPBank", name: "Việt Nam Thịnh Vượng" },
      { bin: "970423", code: "TPB", short_name: "TPBank", name: "Tiên Phong" },
      { bin: "970437", code: "HDB", short_name: "HDBank", name: "Phát triển TP.HCM" },
      { bin: "970403", code: "STB", short_name: "Sacombank", name: "Sài Gòn Thương Tín" },
      { bin: "970441", code: "VIB", short_name: "VIB", name: "Quốc tế" },
      { bin: "970443", code: "SHB", short_name: "SHB", name: "Sài Gòn - Hà Nội" },
      { bin: "970426", code: "MSB", short_name: "MSB", name: "Hàng Hải" },
      { bin: "970440", code: "SEAB", short_name: "SeABank", name: "Đông Nam Á" },
      { bin: "970448", code: "OCB", short_name: "OCB", name: "Phương Đông" },
      { bin: "970449", code: "LPB", short_name: "LPBank", name: "Lộc Phát Việt Nam" },
      { bin: "970428", code: "NAB", short_name: "NamABank", name: "Nam Á" },
      { bin: "970425", code: "ABB", short_name: "ABBank", name: "An Bình" },
      { bin: "970431", code: "EIB", short_name: "Eximbank", name: "Xuất Nhập khẩu" },
      { bin: "970454", code: "VCCB", short_name: "BVBank", name: "Bản Việt" },
      { bin: "963388", code: "TIMO", short_name: "Timo", name: "Timo by BVBank" },
      { bin: "546034", code: "CAKE", short_name: "CAKE", name: "CAKE by VPBank" },
      { bin: "971025", code: "MOMO", short_name: "MoMo", name: "Ví MoMo" },
      { bin: "971101", code: "ZALOPAY", short_name: "ZaloPay", name: "Ví ZaloPay" },
      { bin: "971036", code: "AIRPAY", short_name: "ShopeePay", name: "Ví ShopeePay" },
      { bin: "971011", code: "VNPAY", short_name: "VNPay", name: "Ví VNPAY" }
    ].freeze

    def self.find(query)
      q = query.to_s.strip.upcase
      BANKS.find { |b| b[:bin] == q || b[:code].upcase == q || b[:short_name].upcase == q }
    end
  end
end
