import unittest
from vietqr import VietQR, find_bank, verify_crc

class TestVietQR(unittest.TestCase):
    def test_build_and_verify(self):
        qr = (
            VietQR.create("970422", "0352350917")
            .with_amount(50000)
            .with_memo("Thanh toan tien nuoc")
            .with_account_name("Nguyen Van A")
        )
        payload = qr.build()
        self.assertTrue(verify_crc(payload))
        self.assertIn("970422", payload)
        self.assertIn("0352350917", payload)
        self.assertIn("50000", payload)

    def test_bank_catalog(self):
        bank = find_bank("MB")
        self.assertIsNotNone(bank)
        self.assertEqual(bank["bin"], "970422")
        self.assertTrue(bank["logo"].startswith("/assets/banks/"))

    def test_quicklink(self):
        qr = VietQR.create("VCB", "0011002233").with_amount(100000).with_memo("Coffee")
        link = qr.to_quicklink("compact2", "https://qr.mydomain.vn")
        self.assertTrue(link.startswith("https://qr.mydomain.vn/970436-0011002233-compact2.png"))

    def test_cli_import_and_catalog(self):
        from vietqr.cli import main
        from vietqr.banks import get_all_banks
        banks = get_all_banks()
        self.assertGreater(len(banks), 40)

if __name__ == "__main__":
    unittest.main()
