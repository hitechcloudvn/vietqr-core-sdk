import Foundation

public class VietQR {
    public var bank: String
    public var account: String
    public var amount: Int64 = 0
    public var memo: String = ""
    public var accountName: String = ""
    public var service: String = EMVCo.serviceAccount
    public var initMethod: String = ""

    public init(bank: String, account: String) {
        self.bank = bank
        self.account = account
    }

    @discardableResult
    public func setAmount(_ amt: Int64) -> VietQR {
        self.amount = amt
        return self
    }

    @discardableResult
    public func setMemo(_ note: String) -> VietQR {
        self.memo = note
        return self
    }

    @discardableResult
    public func setAccountName(_ name: String) -> VietQR {
        self.accountName = name
        return self
    }

    @discardableResult
    public func setService(_ srv: String) -> VietQR {
        self.service = srv
        return self
    }

    @discardableResult
    public func setInitMethod(_ method: String) -> VietQR {
        self.initMethod = method
        return self
    }

    public func build() -> String {
        var result = ""

        // 00: Version
        result += EMVCo.formatTlv("00", "01")

        // 01: Initiation method
        let method = !initMethod.isEmpty ? initMethod : (amount > 0 ? "12" : "11")
        result += EMVCo.formatTlv("01", method)

        // 38: VietQR Merchant Account Info
        var consumerData = ""
        consumerData += EMVCo.formatTlv("00", bank)
        consumerData += EMVCo.formatTlv("01", EMVCo.sanitizeAccount(account))

        var providerData = ""
        providerData += EMVCo.formatTlv("00", EMVCo.napasGuid)
        providerData += EMVCo.formatTlv("01", consumerData)
        providerData += EMVCo.formatTlv("02", service)

        result += EMVCo.formatTlv("38", providerData)

        // 53: Currency (704 = VND)
        result += EMVCo.formatTlv("53", EMVCo.currencyVnd)

        // 54: Amount
        if amount > 0 {
            result += EMVCo.formatTlv("54", String(amount))
        }

        // 58: Country Code
        result += EMVCo.formatTlv("58", EMVCo.countryVn)

        // 59: Merchant Name
        if !accountName.isEmpty {
            result += EMVCo.formatTlv("59", EMVCo.sanitizeName(accountName))
        }

        // 62: Additional Data (08 = Purpose/Memo)
        if !memo.isEmpty {
            let cleanMemo = EMVCo.sanitizeMemo(memo)
            result += EMVCo.formatTlv("62", EMVCo.formatTlv("08", cleanMemo))
        }

        // 63: CRC prefix
        let raw = result + "6304"
        let crc = EMVCo.generateCrc(raw)
        return raw + crc
    }

    public static func createMoMoQR(accountNumber: String, amount: Int64 = 0) -> VietQR {
        let qr = VietQR(bank: "971025", account: accountNumber)
        qr.setAmount(amount)
        return qr
    }

    public static func createZaloPayQR(accountNumber: String, amount: Int64 = 0) -> VietQR {
        let qr = VietQR(bank: "970454", account: accountNumber)
        qr.setAmount(amount)
        return qr
    }
}
