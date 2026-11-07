import Foundation

public struct VNPayQR {
    public var merchantId: String
    public var merchantName: String
    public var store: String?
    public var terminal: String?
    public var amount: Int64
    public var billNumber: String?
    public var mobileNumber: String?
    public var loyaltyNumber: String?
    public var reference: String?
    public var customerLabel: String?
    public var purpose: String?

    public init(
        merchantId: String,
        merchantName: String,
        store: String? = nil,
        terminal: String? = nil,
        amount: Int64 = 0,
        billNumber: String? = nil,
        mobileNumber: String? = nil,
        loyaltyNumber: String? = nil,
        reference: String? = nil,
        customerLabel: String? = nil,
        purpose: String? = nil
    ) {
        self.merchantId = merchantId
        self.merchantName = merchantName
        self.store = store
        self.terminal = terminal
        self.amount = amount
        self.billNumber = billNumber
        self.mobileNumber = mobileNumber
        self.loyaltyNumber = loyaltyNumber
        self.reference = reference
        self.customerLabel = customerLabel
        self.purpose = purpose
    }

    public func build() -> String {
        var result = ""
        result += EMVCo.formatTlv("00", "01")
        result += EMVCo.formatTlv("01", amount > 0 ? "12" : "11")

        var provider = ""
        provider += EMVCo.formatTlv("00", EMVCo.vnpayGuid)
        provider += EMVCo.formatTlv("01", merchantId)
        result += EMVCo.formatTlv("26", provider)

        result += EMVCo.formatTlv("53", EMVCo.currencyVnd)
        if amount > 0 {
            result += EMVCo.formatTlv("54", String(amount))
        }
        result += EMVCo.formatTlv("58", EMVCo.countryVn)
        if !merchantName.isEmpty {
            result += EMVCo.formatTlv("59", EMVCo.sanitizeName(merchantName))
        }

        var addData = ""
        if let bill = billNumber, !bill.isEmpty { addData += EMVCo.formatTlv("01", bill) }
        if let phone = mobileNumber, !phone.isEmpty { addData += EMVCo.formatTlv("02", phone) }
        if let s = store, !s.isEmpty { addData += EMVCo.formatTlv("03", EMVCo.removeDiacritics(s)) }
        if let loy = loyaltyNumber, !loy.isEmpty { addData += EMVCo.formatTlv("04", loy) }
        if let ref = reference, !ref.isEmpty { addData += EMVCo.formatTlv("05", ref) }
        if let cus = customerLabel, !cus.isEmpty { addData += EMVCo.formatTlv("06", cus) }
        if let term = terminal, !term.isEmpty { addData += EMVCo.formatTlv("07", term) }
        if let pur = purpose, !pur.isEmpty { addData += EMVCo.formatTlv("08", EMVCo.sanitizeMemo(pur)) }

        if !addData.isEmpty {
            result += EMVCo.formatTlv("62", addData)
        }

        let raw = result + "6304"
        let crc = EMVCo.generateCrc(raw)
        return raw + crc
    }
}
