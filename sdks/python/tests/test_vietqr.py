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

    def test_vnpay_gateway(self):
        from vietqr.vnpay import VNPayGateway
        gw = VNPayGateway("DEMOVNPAY", "SECRETKEY123456", test_mode=True)
        url = gw.build_payment_url(
            amount=100000,
            order_info="Test Order",
            txn_ref="DH001",
            ip_addr="127.0.0.1",
            return_url="https://site.vn/cb",
            create_date="20260408120000",
        )
        self.assertTrue(url.startswith("https://sandbox.vnpayment.vn/paymentv2/vpcpay.html?"))
        self.assertIn("vnp_Amount=10000000", url)
        self.assertIn("vnp_SecureHash=", url)

    def test_cli_import_and_catalog(self):
        from vietqr.cli import main
        from vietqr.banks import get_all_banks
        banks = get_all_banks()
        self.assertGreater(len(banks), 40)

    def test_card_and_decode(self):
        from vietqr import ServiceType, QRPay
        qr = (
            VietQR.create("VCB", "9704360012345678")
            .with_amount(250000)
            .with_memo("Card Transfer")
            .with_account_name("Tran Van B")
            .with_service_type(ServiceType.CARD)
        )
        payload = qr.build()
        self.assertTrue(verify_crc(payload))
        self.assertIn("QRIBFTTC", payload)

        decoded = VietQR.decode(payload)
        self.assertTrue(decoded.is_valid)
        self.assertEqual(decoded.bin, "970436")
        self.assertEqual(decoded.account, "9704360012345678")
        self.assertEqual(decoded.amount, 250000)
        self.assertEqual(decoded.service_type, "QRIBFTTC")

        # Test QRPay alias
        decoded_qrpay = QRPay.parse(payload)
        self.assertTrue(decoded_qrpay.is_valid)
        self.assertEqual(decoded_qrpay.account, "9704360012345678")

if __name__ == "__main__":
    unittest.main()
