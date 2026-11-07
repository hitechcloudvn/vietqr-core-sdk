import Foundation

public struct BankApp {
    public let appId: String
    public let appName: String
    public let bankCode: String
    public let bin: String
    public let iosScheme: String
    public let androidScheme: String
    public let androidPackage: String
    public let androidIntentHost: String
    public let appStoreId: String
    public let autofill: Bool

    public init(
        appId: String,
        appName: String,
        bankCode: String,
        bin: String,
        iosScheme: String,
        androidScheme: String,
        androidPackage: String,
        androidIntentHost: String = "",
        appStoreId: String = "",
        autofill: Bool = false
    ) {
        self.appId = appId
        self.appName = appName
        self.bankCode = bankCode
        self.bin = bin
        self.iosScheme = iosScheme
        self.androidScheme = androidScheme
        self.androidPackage = androidPackage
        self.androidIntentHost = androidIntentHost
        self.appStoreId = appStoreId
        self.autofill = autofill
    }
}

public class Deeplink {
    public var bank: String
    public var account: String
    public var amount: Int64 = 0
    public var memo: String = ""
    public var accountName: String = ""
    public var domain: String = "localhost:8080"
    public var scheme: String = "https"

    public init(bank: String, account: String) {
        self.bank = bank
        self.account = account
    }

    @discardableResult
    public func setAmount(_ amt: Int64) -> Deeplink {
        self.amount = amt
        return self
    }

    @discardableResult
    public func setMemo(_ note: String) -> Deeplink {
        self.memo = note
        return self
    }

    @discardableResult
    public func setAccountName(_ name: String) -> Deeplink {
        self.accountName = name
        return self
    }

    @discardableResult
    public func setDomain(_ dom: String) -> Deeplink {
        self.domain = dom
        return self
    }

    @discardableResult
    public func setScheme(_ sch: String) -> Deeplink {
        self.scheme = sch
        return self
    }

    public func buildWebHub() -> String {
        let cleanAcc = EMVCo.sanitizeAccount(account)
        var params: [String] = [
            "bin=\(bank.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? bank)",
            "acc=\(cleanAcc.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? cleanAcc)"
        ]
        if amount > 0 { params.append("amount=\(amount)") }
        if !memo.isEmpty {
            let clean = EMVCo.sanitizeMemo(memo)
            params.append("desc=\(clean.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? clean)")
        }
        if !accountName.isEmpty {
            let clean = EMVCo.sanitizeName(accountName)
            params.append("name=\(clean.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? clean)")
        }

        let cleanDom = domain.trimmingCharacters(in: CharacterSet(charactersIn: "/"))
        return "\(scheme)://\(cleanDom)/qr/pay?\(params.joined(separator: "&"))"
    }

    public func buildIosScheme(_ app: BankApp) -> String {
        let cleanAcc = EMVCo.sanitizeAccount(account)
        let cleanMemo = EMVCo.sanitizeMemo(memo)
        let ba = "\(cleanAcc)@\(bank)".addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? ""
        let tn = cleanMemo.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? ""
        let query = "ba=\(ba)&am=\(amount)&tn=\(tn)"
        return "\(app.iosScheme)?\(query)"
    }
}
