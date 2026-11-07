import Foundation

public struct EMVCo {
    public static let napasGuid = "A000000727"
    public static let vnpayGuid = "A000000775"
    public static let currencyVnd = "704"
    public static let countryVn = "VN"
    public static let serviceAccount = "QRIBFTTA"
    public static let serviceCard = "QRIBFTTC"

    /// Compute CRC16-CCITT False (Poly: 0x1021, Init: 0xFFFF, no reflection)
    public static func crc16(_ input: String) -> UInt16 {
        let bytes = Array(input.utf8)
        var crc: UInt16 = 0xFFFF
        for b in bytes {
            crc ^= (UInt16(b) & 0xFF) << 8
            for _ in 0..<8 {
                if (crc & 0x8000) != 0 {
                    crc = ((crc << 1) ^ 0x1021) & 0xFFFF
                } else {
                    crc = (crc << 1) & 0xFFFF
                }
            }
        }
        return crc & 0xFFFF
    }

    public static func generateCrc(_ content: String) -> String {
        let code = crc16(content)
        return String(format: "%04X", code)
    }

    public static func verifyCrc(_ payload: String) -> Bool {
        guard payload.count >= 8 else { return false }
        let prefixIndex = payload.index(payload.endIndex, offsetBy: -4)
        let prefix = String(payload[..<prefixIndex])
        let expected = String(payload[prefixIndex...]).uppercased()
        return generateCrc(prefix) == expected
    }

    public static func formatTlv(_ tag: String, _ value: String?) -> String {
        guard let val = value, !val.isEmpty else { return "" }
        let len = String(format: "%02d", val.count)
        return "\(tag)\(len)\(val)"
    }

    public static func removeDiacritics(_ text: String) -> String {
        var s = text.replacingOccurrences(of: "đ", with: "d").replacingOccurrences(of: "Đ", with: "D")
        s = s.folding(options: .diacriticInsensitive, locale: .current)
        return s
    }

    public static func sanitizeAccount(_ account: String) -> String {
        return account.filter { $0.isLetter || $0.isNumber }
    }

    public static func sanitizeMemo(_ memo: String) -> String {
        var clean = removeDiacritics(memo.trimmingCharacters(in: .whitespacesAndNewlines))
        let allowed = CharacterSet.alphanumerics.union(CharacterSet(charactersIn: " -_."))
        clean = clean.unicodeScalars.filter { allowed.contains($0) }.map { String($0) }.joined()
        if clean.count > 50 {
            clean = String(clean.prefix(50))
        }
        return clean
    }

    public static func sanitizeName(_ name: String) -> String {
        var clean = removeDiacritics(name.trimmingCharacters(in: .whitespacesAndNewlines)).uppercased()
        let allowed = CharacterSet.alphanumerics.union(CharacterSet(charactersIn: " "))
        clean = clean.unicodeScalars.filter { allowed.contains($0) }.map { String($0) }.joined()
        if clean.count > 25 {
            clean = String(clean.prefix(25))
        }
        return clean
    }
}
