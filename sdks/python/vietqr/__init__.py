from .emvco import (
    build_payload,
    build_vnpay_payload,
    verify_crc,
    crc16,
    crc16_hex,
    ServiceType,
    VNPAY_AID,
    NAPAS_AID,
    decode_payload,
    parse_tlv,
    DecodedVietQr,
)
from .banks import get_all_banks, find_bank, normalize_to_bin
from .deeplink import get_all_deeplinks, find_deeplink_app, generate_deeplink
from .quicklink import generate_quicklink
from .vnpay import VNPayGateway, VNPAY_BANK_CODES

class VNPayQR:
    def __init__(self, merchant_id: str, merchant_name: str, **kwargs):
        self.merchant_id = merchant_id
        self.merchant_name = merchant_name
        self.store = kwargs.get("store")
        self.terminal = kwargs.get("terminal")
        self.amount = kwargs.get("amount", 0)
        self.bill_number = kwargs.get("bill_number")
        self.mobile_number = kwargs.get("mobile_number")
        self.loyalty_number = kwargs.get("loyalty_number")
        self.reference = kwargs.get("reference")
        self.customer_label = kwargs.get("customer_label")
        self.purpose = kwargs.get("purpose")

    def build(self) -> str:
        return build_vnpay_payload(
            merchant_id=self.merchant_id,
            merchant_name=self.merchant_name,
            store=self.store,
            terminal=self.terminal,
            amount=self.amount,
            bill_number=self.bill_number,
            mobile_number=self.mobile_number,
            loyalty_number=self.loyalty_number,
            reference=self.reference,
            customer_label=self.customer_label,
            purpose=self.purpose,
        )

class VietQR:
    def __init__(self, bank: str, account: str):
        self.bank = bank
        self.account = account
        self.amount = 0
        self.memo = None
        self.account_name = None
        self.service_type = ServiceType.ACCOUNT

    @classmethod
    def create(cls, bank: str, account: str):
        return cls(bank, account)

    def with_amount(self, amount: int):
        self.amount = amount
        return self

    def with_memo(self, memo: str):
        self.memo = memo
        return self

    def with_account_name(self, name: str):
        self.account_name = name
        return self

    def with_service_type(self, st: ServiceType):
        self.service_type = st
        return self

    def build(self) -> str:
        bin_code = normalize_to_bin(self.bank)
        return build_payload(
            bin_code,
            self.account,
            self.amount,
            self.memo,
            self.account_name,
            self.service_type
        )

    def to_quicklink(self, template: str = "compact2", base_url: str = "/image", format: str = "png") -> str:
        return generate_quicklink(
            self.bank,
            self.account,
            template,
            self.amount,
            self.memo,
            self.account_name,
            base_url,
            format,
        )

    def to_svg_url(self, template: str = "compact2", base_url: str = "/image") -> str:
        return self.to_quicklink(template, base_url, format="svg")

    def to_png_url(self, template: str = "compact2", base_url: str = "/image") -> str:
        return self.to_quicklink(template, base_url, format="png")

    def to_deeplink(self, app_id: str, for_ios: bool = False) -> str:
        return generate_deeplink(
            app_id,
            self.bank,
            self.account,
            self.amount,
            self.memo,
            for_ios
        )

    @staticmethod
    def verify(payload: str) -> bool:
        return verify_crc(payload)

    @staticmethod
    def decode(payload: str) -> DecodedVietQr:
        return decode_payload(payload)

    @staticmethod
    def parse(payload: str) -> DecodedVietQr:
        return decode_payload(payload)

class QRPay:
    @staticmethod
    def parse(payload: str) -> DecodedVietQr:
        return decode_payload(payload)

    @staticmethod
    def build(bank: str, account: str, amount: int = 0, memo: str = "", account_name: str = "", service_type: ServiceType = ServiceType.ACCOUNT) -> str:
        bin_code = normalize_to_bin(bank)
        return build_payload(bin_code, account, amount, memo, account_name, service_type)

__all__ = [
    "VietQR",
    "QRPay",
    "VNPayQR",
    "VNPayGateway",
    "VNPAY_BANK_CODES",
    "ServiceType",
    "DecodedVietQr",
    "decode_payload",
    "parse_tlv",
    "build_payload",
    "verify_crc",
    "crc16",
    "crc16_hex",
    "get_all_banks",
    "find_bank",
    "normalize_to_bin",
    "get_all_deeplinks",
    "find_deeplink_app",
    "generate_deeplink",
    "generate_quicklink",
]
