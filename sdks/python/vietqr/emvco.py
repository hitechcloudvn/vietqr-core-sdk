import re
import unicodedata
from enum import Enum
from typing import Optional

class ServiceType(str, Enum):
    ACCOUNT = "QRIBFTTA"
    CARD = "QRIBFTTC"

NAPAS_AID = "A000000727"
CURRENCY_VND = "704"
COUNTRY_VN = "VN"

def crc16(data: bytes) -> int:
    crc = 0xFFFF
    for b in data:
        crc ^= (b << 8)
        for _ in range(8):
            if crc & 0x8000:
                crc = ((crc << 1) ^ 0x1021) & 0xFFFF
            else:
                crc = (crc << 1) & 0xFFFF
    return crc & 0xFFFF

def crc16_hex(data: bytes) -> str:
    return f"{crc16(data):04X}"

def strip_accents(text: str) -> str:
    text = unicodedata.normalize("NFD", text)
    text = "".join(c for c in text if unicodedata.category(c) != "Mn")
    return text.replace("đ", "d").replace("Đ", "D")

def sanitize_memo(memo: str, max_len: int = 50) -> str:
    cleaned = strip_accents(memo)
    cleaned = re.sub(r"[^a-zA-Z0-9 _-]", " ", cleaned)
    cleaned = re.sub(r"\s+", " ", cleaned).strip()
    return cleaned[:min(max_len, 50)]

def sanitize_name(name: str) -> str:
    cleaned = strip_accents(name).upper()
    cleaned = re.sub(r"[^A-Z0-9 ]", " ", cleaned)
    cleaned = re.sub(r"\s+", " ", cleaned).strip()
    return cleaned[:25]

def tlv(tag: str, val: str) -> str:
    return f"{tag}{len(val):02d}{val}"

def build_payload(
    bank_bin: str,
    account: str,
    amount: int = 0,
    memo: Optional[str] = None,
    account_name: Optional[str] = None,
    service_type: ServiceType = ServiceType.ACCOUNT
) -> str:
    clean_bin = re.sub(r"\D", "", bank_bin)
    if len(clean_bin) != 6:
        raise ValueError(f"Invalid Bank BIN: '{bank_bin}', expected 6 digits")

    clean_acc = re.sub(r"[^a-zA-Z0-9]", "", account)
    if not clean_acc:
        raise ValueError("Account number cannot be empty")

    sub_acc = tlv("00", clean_bin) + tlv("01", clean_acc)
    tag38 = tlv("00", NAPAS_AID) + tlv("01", sub_acc) + tlv("02", service_type.value)

    buf = ""
    buf += tlv("00", "01") # Version
    buf += tlv("01", "12" if amount > 0 else "11") # Initiation method
    buf += tlv("38", tag38)
    buf += tlv("53", CURRENCY_VND)

    if amount > 0:
        buf += tlv("54", str(amount))

    buf += tlv("58", COUNTRY_VN)

    if account_name and account_name.strip():
        name = sanitize_name(account_name)
        if name:
            buf += tlv("59", name)

    if memo and memo.strip():
        m = sanitize_memo(memo)
        if m:
            buf += tlv("62", tlv("08", m))

    buf += "6304"
    crc = crc16_hex(buf.encode("ascii"))
    return buf + crc

def verify_crc(payload: str) -> bool:
    payload = payload.strip()
    if len(payload) < 8:
        return False
    data = payload[:-4]
    expected = crc16_hex(data.encode("ascii"))
    return payload[-4:].upper() == expected

VNPAY_AID = "A000000775"

def build_vnpay_payload(
    merchant_id: str,
    merchant_name: str,
    store: Optional[str] = None,
    terminal: Optional[str] = None,
    amount: int = 0,
    bill_number: Optional[str] = None,
    mobile_number: Optional[str] = None,
    loyalty_number: Optional[str] = None,
    reference: Optional[str] = None,
    customer_label: Optional[str] = None,
    purpose: Optional[str] = None,
) -> str:
    buf = ""
    buf += tlv("00", "01")
    buf += tlv("01", "12" if amount > 0 else "11")

    provider = tlv("00", VNPAY_AID) + tlv("01", merchant_id)
    buf += tlv("26", provider)

    buf += tlv("53", CURRENCY_VND)
    if amount > 0:
        buf += tlv("54", str(amount))
    buf += tlv("58", COUNTRY_VN)

    if merchant_name:
        name = sanitize_name(merchant_name)
        if name:
            buf += tlv("59", name)

    add_data = ""
    if bill_number:
        add_data += tlv("01", bill_number)
    if mobile_number:
        add_data += tlv("02", mobile_number)
    if store:
        add_data += tlv("03", strip_accents(store))
    if loyalty_number:
        add_data += tlv("04", loyalty_number)
    if reference:
        add_data += tlv("05", reference)
    if customer_label:
        add_data += tlv("06", customer_label)
    if terminal:
        add_data += tlv("07", terminal)
    if purpose:
        add_data += tlv("08", sanitize_memo(purpose))

    if add_data:
        buf += tlv("62", add_data)

    buf += "6304"
    crc = crc16_hex(buf.encode("ascii"))
    return buf + crc

class DecodedVietQr:
    def __init__(self):
        self.is_valid: bool = False
        self.version: Optional[str] = None
        self.init_method: Optional[str] = None
        self.bin: Optional[str] = None
        self.account: Optional[str] = None
        self.amount: Optional[int] = None
        self.memo: Optional[str] = None
        self.account_name: Optional[str] = None
        self.service_type: Optional[str] = None
        self.currency: Optional[str] = None
        self.country: Optional[str] = None
        self.merchant_name: Optional[str] = None
        self.merchant_city: Optional[str] = None
        self.terminal: Optional[str] = None
        self.reference: Optional[str] = None
        self.bill_number: Optional[str] = None
        self.mobile_number: Optional[str] = None
        self.store: Optional[str] = None
        self.raw_crc: Optional[str] = None
        self.expected_crc: Optional[str] = None
        self.provider_guid: Optional[str] = None
        self.provider_merchant_id: Optional[str] = None

    def to_dict(self):
        return {k: v for k, v in self.__dict__.items() if v is not None}

def parse_tlv(raw: str):
    res = []
    idx = 0
    while idx + 4 <= len(raw):
        tag = raw[idx:idx+2]
        try:
            length = int(raw[idx+2:idx+4])
        except ValueError:
            break
        start = idx + 4
        end = start + length
        if end > len(raw):
            break
        value = raw[start:end]
        res.append((tag, length, value))
        idx = end
    return res

def decode_payload(payload: str) -> DecodedVietQr:
    decoded = DecodedVietQr()
    trimmed = payload.strip()
    if len(trimmed) < 8:
        return decoded
    data_len = len(trimmed) - 4
    data_part = trimmed[:data_len]
    raw_crc = trimmed[data_len:]
    expected_crc = crc16_hex(data_part.encode("ascii"))
    decoded.is_valid = raw_crc.upper() == expected_crc.upper()
    decoded.raw_crc = raw_crc
    decoded.expected_crc = expected_crc

    root_tlvs = parse_tlv(data_part)
    for tag, _, val in root_tlvs:
        if tag == "00":
            decoded.version = val
        elif tag == "01":
            decoded.init_method = val
        elif tag in ("26", "38"):
            sub_tlvs = parse_tlv(val)
            for stag, _, sval in sub_tlvs:
                if stag == "00":
                    decoded.provider_guid = sval
                elif stag == "01":
                    if decoded.provider_guid == NAPAS_AID or tag == "38":
                        acc_tlvs = parse_tlv(sval)
                        for atag, _, aval in acc_tlvs:
                            if atag == "00":
                                decoded.bin = aval
                            elif atag == "01":
                                decoded.account = aval
                    else:
                        decoded.provider_merchant_id = sval
                elif stag == "02":
                    decoded.service_type = sval
        elif tag == "53":
            decoded.currency = val
        elif tag == "54":
            try:
                decoded.amount = int(float(val))
            except ValueError:
                pass
        elif tag == "58":
            decoded.country = val
        elif tag == "59":
            decoded.account_name = val
            decoded.merchant_name = val
        elif tag == "60":
            decoded.merchant_city = val
        elif tag == "62":
            add_tlvs = parse_tlv(val)
            for atag, _, aval in add_tlvs:
                if atag == "01":
                    decoded.bill_number = aval
                elif atag == "02":
                    decoded.mobile_number = aval
                elif atag == "03":
                    decoded.store = aval
                elif atag == "05":
                    decoded.reference = aval
                elif atag == "07":
                    decoded.terminal = aval
                elif atag == "08":
                    decoded.memo = aval

    return decoded
