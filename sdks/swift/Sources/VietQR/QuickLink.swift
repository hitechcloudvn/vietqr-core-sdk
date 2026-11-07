import Foundation

public class QuickLink {
    public var bank: String
    public var account: String
    public var amount: Int64 = 0
    public var memo: String = ""
    public var accountName: String = ""
    public var template: String = "compact2"
    public var domain: String = "localhost:8080"
    public var scheme: String = "https"

    public init(bank: String, account: String) {
        self.bank = bank
        self.account = account
    }

    @discardableResult
    public func setAmount(_ amt: Int64) -> QuickLink {
        self.amount = amt
        return self
    }

    @discardableResult
    public func setMemo(_ note: String) -> QuickLink {
        self.memo = note
        return self
    }

    @discardableResult
    public func setAccountName(_ name: String) -> QuickLink {
        self.accountName = name
        return self
    }

    @discardableResult
    public func setTemplate(_ tmpl: String) -> QuickLink {
        self.template = tmpl
        return self
    }

    @discardableResult
    public func setDomain(_ dom: String) -> QuickLink {
        self.domain = dom
        return self
    }

    @discardableResult
    public func setScheme(_ sch: String) -> QuickLink {
        self.scheme = sch
        return self
    }

    public func build() -> String {
        let cleanAcc = EMVCo.sanitizeAccount(account)
        let cleanDom = domain.trimmingCharacters(in: CharacterSet(charactersIn: "/"))
        let slug = "\(bank)-\(cleanAcc)-\(template).png"

        var params: [String] = []
        if amount > 0 { params.append("amount=\(amount)") }
        if !memo.isEmpty {
            let clean = EMVCo.sanitizeMemo(memo)
            let enc = clean.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? clean
            params.append("addInfo=\(enc)")
        }
        if !accountName.isEmpty {
            let clean = EMVCo.sanitizeName(accountName)
            let enc = clean.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? clean
            params.append("accountName=\(enc)")
        }

        let query = params.isEmpty ? "" : "?\(params.joined(separator: "&"))"
        return "\(scheme)://\(cleanDom)/image/\(slug)\(query)"
    }
}
