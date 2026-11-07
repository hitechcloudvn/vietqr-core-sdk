import XCTest
@testable import VietQR

final class VietQRTests: XCTestCase {
    func testVietQRGenerateAndCrc() {
        let qr = VietQR(bank: "970436", account: "1234567890")
            .setAmount(100000)
            .setMemo("Don hang 100")
            .setAccountName("NGUYEN VAN A")
            .build()

        XCTAssertTrue(EMVCo.verifyCrc(qr))
        XCTAssertTrue(qr.contains("970436"))
        XCTAssertTrue(qr.contains("1234567890"))
        XCTAssertTrue(qr.contains("100000"))
    }

    func testVNPayQRGenerate() {
        let vnpay = VNPayQR(
            merchantId: "0108799042",
            merchantName: "MYPHAMHER",
            store: "MY PHAM HER",
            terminal: "MPHER01"
        ).build()

        XCTAssertTrue(EMVCo.verifyCrc(vnpay))
        XCTAssertTrue(vnpay.contains("A000000775"))
    }

    func testQuickLink() {
        let link = QuickLink(bank: "970436", account: "1234567890")
            .setDomain("qr.yourdomain.com")
            .setAmount(50000)
            .setTemplate("compact2")
            .build()

        XCTAssertTrue(link.hasPrefix("https://qr.yourdomain.com/image/970436-1234567890-compact2.png"))
    }
}
