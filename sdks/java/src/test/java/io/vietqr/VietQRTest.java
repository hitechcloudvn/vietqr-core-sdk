package io.vietqr;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

public class VietQRTest {

    @Test
    public void testBuildAndVerify() {
        VietQR qr = VietQR.of("970422", "0352350917")
                .amount(50000)
                .memo("Thanh toan hop dong")
                .accountName("Nguyen Van A");

        String payload = qr.build();
        assertNotNull(payload);
        assertTrue(VietQR.verify(payload));
        assertTrue(payload.contains("970422"));
        assertTrue(payload.contains("0352350917"));
        assertTrue(payload.contains("50000"));
    }

    @Test
    public void testBankCatalog() {
        BankCatalog.BankInfo bank = BankCatalog.find("VCB");
        assertNotNull(bank);
        assertEquals("970436", bank.bin);
        assertTrue(bank.logo.startsWith("/assets/banks/"));
    }

    @Test
    public void testQuickLink() {
        VietQR qr = VietQR.of("MB", "0352350917").amount(100000).memo("Don 123");
        String ql = qr.toQuickLink("compact2", "https://qr.mydomain.vn");
        assertTrue(ql.startsWith("https://qr.mydomain.vn/970422-0352350917-compact2.png"));
    }
}
