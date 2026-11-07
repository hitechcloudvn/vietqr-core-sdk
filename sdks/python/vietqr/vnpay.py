import hmac
import hashlib
import urllib.parse
from datetime import datetime
from typing import Dict, Any, Optional

VNPAY_BANK_CODES = {
    "VNPAYQR": "VNPAYQR",
    "VNBANK": "VNBANK",
    "INTCARD": "INTCARD",
    "VIETCOMBANK": "VCB",
    "VIETINBANK": "CTG",
    "BIDV": "BIDV",
    "AGRIBANK": "VBA",
    "TECHCOMBANK": "TCB",
    "MBBANK": "MB",
    "ACB": "ACB",
    "VPBANK": "VPB",
    "SACOMBANK": "STB",
    "HDBANK": "HDB",
    "TPBANK": "TPB",
    "SHB": "SHB",
    "VIB": "VIB",
    "MSB": "MSB",
    "SCB": "SCB",
    "OCB": "OCB",
    "EXIMBANK": "EIB",
    "SEABANK": "SEAB",
    "NAMABANK": "NAB",
    "NCB": "NCB",
    "ABBANK": "ABB",
    "BVB": "BVB",
    "VIETABANK": "VAB",
    "SAIGONBANK": "SGB",
    "PVCOMBANK": "PVCOMBANK",
    "BACABANK": "BAB",
    "KIENLONGBANK": "KLB",
    "LPBANK": "LPB",
}

class VNPayGateway:
    """
    VNPay v2.1.0 Payment Gateway Client
    Supports HMAC-SHA512 payment URL generation and IPN/Return signature validation.
    """
    def __init__(self, tmn_code: str, secure_secret: str, test_mode: bool = True, base_url: Optional[str] = None):
        self.tmn_code = tmn_code
        self.secure_secret = secure_secret
        if base_url:
            self.base_url = base_url
        else:
            self.base_url = (
                "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html"
                if test_mode
                else "https://pay.vnpayment.vn/vpcpay.html"
            )

    def build_payment_url(
        self,
        amount: int,
        order_info: str,
        txn_ref: str,
        ip_addr: str,
        return_url: str,
        bank_code: Optional[str] = None,
        order_type: str = "other",
        locale: str = "vn",
        create_date: Optional[str] = None,
        expire_date: Optional[str] = None,
    ) -> str:
        date_str = create_date or datetime.now().strftime("%Y%m%d%H%M%S")
        vnp_params = {
            "vnp_Version": "2.1.0",
            "vnp_Command": "pay",
            "vnp_TmnCode": self.tmn_code,
            "vnp_Locale": locale,
            "vnp_CurrCode": "VND",
            "vnp_TxnRef": txn_ref,
            "vnp_OrderInfo": order_info,
            "vnp_OrderType": order_type,
            "vnp_Amount": str(int(amount * 100)),
            "vnp_ReturnUrl": return_url,
            "vnp_IpAddr": ip_addr,
            "vnp_CreateDate": date_str,
        }

        if bank_code:
            vnp_params["vnp_BankCode"] = bank_code
        if expire_date:
            vnp_params["vnp_ExpireDate"] = expire_date

        sorted_params = sorted(vnp_params.items())
        sign_data_parts = []
        query_parts = []

        for k, v in sorted_params:
            if v is not None and v != "":
                enc_k = urllib.parse.quote_plus(str(k))
                enc_v = urllib.parse.quote_plus(str(v))
                sign_data_parts.append(f"{enc_k}={enc_v}")
                query_parts.append(f"{enc_k}={enc_v}")

        sign_data = "&".join(sign_data_parts)
        signature = hmac.new(
            self.secure_secret.encode("utf-8"),
            sign_data.encode("utf-8"),
            hashlib.sha512,
        ).hexdigest()

        return f"{self.base_url}?{'&'.join(query_parts)}&vnp_SecureHash={signature}"

    def verify_return_url(self, query_params: Dict[str, Any]) -> Dict[str, Any]:
        raw_hash = query_params.get("vnp_SecureHash")
        if not raw_hash:
            return {"is_success": False, "message": "Missing vnp_SecureHash"}

        clean_params = {}
        for k, v in query_params.items():
            if k.startswith("vnp_") and k not in ("vnp_SecureHash", "vnp_SecureHashType"):
                val = v[0] if isinstance(v, list) else v
                clean_params[k] = str(val)

        sorted_params = sorted(clean_params.items())
        sign_data = "&".join(
            f"{urllib.parse.quote_plus(k)}={urllib.parse.quote_plus(v)}"
            for k, v in sorted_params
        )

        expected_hash = hmac.new(
            self.secure_secret.encode("utf-8"),
            sign_data.encode("utf-8"),
            hashlib.sha512,
        ).hexdigest()

        is_match = raw_hash.lower() == expected_hash.lower()
        response_code = clean_params.get("vnp_ResponseCode")
        is_success = is_match and response_code == "00"

        amt_raw = clean_params.get("vnp_Amount")
        amount = int(amt_raw) // 100 if amt_raw and amt_raw.isdigit() else None

        return {
            "is_success": is_success,
            "message": "Success" if is_success else ("Invalid checksum" if not is_match else f"Error code {response_code}"),
            "amount": amount,
            "order_info": clean_params.get("vnp_OrderInfo"),
            "txn_ref": clean_params.get("vnp_TxnRef"),
            "response_code": response_code,
            "transaction_no": clean_params.get("vnp_TransactionNo"),
            "bank_code": clean_params.get("vnp_BankCode"),
            "card_type": clean_params.get("vnp_CardType"),
            "pay_date": clean_params.get("vnp_PayDate"),
        }
