package io.vietqr

import org.junit.jupiter.api.Test
import kotlin.test.assertTrue

class VietQRTest {
    @Test
    fun testVietQRGenerateAndCrc() {
        val qr = VietQR("970436", "1234567890")
            .amount(100000)
            .memo("Don hang 100")
            .accountName("NGUYEN VAN A")
            .build()

        assertTrue(EMVCo.verifyCrc(qr))
        assertTrue(qr.contains("970436"))
        assertTrue(qr.contains("1234567890"))
        assertTrue(qr.contains("100000"))
    }

    @Test
    fun testVNPayQRGenerate() {
        val vnpay = VNPayQR(
            merchantId = "0108799042",
            merchantName = "MYPHAMHER",
            store = "MY PHAM HER",
            terminal = "MPHER01"
        ).build()

        assertTrue(EMVCo.verifyCrc(vnpay))
        assertTrue(vnpay.contains("A000000775"))
    }

    @Test
    fun testQuickLink() {
        val link = QuickLink("970436", "1234567890")
            .domain("qr.yourdomain.com")
            .amount(50000)
            .template("compact2")
            .build()

        assertTrue(link.startsWith("https://qr.yourdomain.com/image/970436-1234567890-compact2.png"))
    }
}
