use std::collections::BTreeMap;
use hmac::{Hmac, Mac};
use sha2::Sha512;
use urlencoding::encode;

type HmacSha512 = Hmac<Sha512>;

#[derive(Clone, Debug)]
pub struct VNPayGateway {
    pub tmn_code: String,
    pub hash_secret: String,
    pub payment_url: String,
    pub test_mode: bool,
}

impl VNPayGateway {
    pub fn new(tmn_code: impl Into<String>, hash_secret: impl Into<String>, test_mode: bool) -> Self {
        let payment_url = if test_mode {
            "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html".to_string()
        } else {
            "https://pay.vnpayment.vn/paymentv2/vpcpay.html".to_string()
        };
        Self {
            tmn_code: tmn_code.into(),
            hash_secret: hash_secret.into(),
            payment_url,
            test_mode,
        }
    }

    pub fn build_payment_url(
        &self,
        amount: u64,
        order_info: &str,
        txn_ref: &str,
        ip_addr: &str,
        return_url: &str,
        create_date: &str,
        bank_code: Option<&str>,
        order_type: Option<&str>,
        locale: Option<&str>,
    ) -> Result<String, String> {
        let mut params = BTreeMap::new();
        params.insert("vnp_Version", "2.1.0".to_string());
        params.insert("vnp_Command", "pay".to_string());
        params.insert("vnp_TmnCode", self.tmn_code.clone());
        params.insert("vnp_Amount", (amount * 100).to_string());
        params.insert("vnp_CurrCode", "VND".to_string());
        params.insert("vnp_TxnRef", txn_ref.to_string());
        params.insert("vnp_OrderInfo", order_info.to_string());
        params.insert("vnp_OrderType", order_type.unwrap_or("other").to_string());
        params.insert("vnp_Locale", locale.unwrap_or("vn").to_string());
        params.insert("vnp_ReturnUrl", return_url.to_string());
        params.insert("vnp_IpAddr", ip_addr.to_string());
        params.insert("vnp_CreateDate", create_date.to_string());

        if let Some(bc) = bank_code {
            if !bc.trim().is_empty() {
                params.insert("vnp_BankCode", bc.trim().to_string());
            }
        }

        let mut hash_data = String::new();
        let mut query = String::new();
        let mut first = true;

        for (k, v) in &params {
            if !v.is_empty() {
                let enc_k = encode(k);
                let enc_v = encode(v);
                if !first {
                    hash_data.push('&');
                    query.push('&');
                }
                first = false;
                hash_data.push_str(&format!("{}={}", enc_k, enc_v));
                query.push_str(&format!("{}={}", enc_k, enc_v));
            }
        }

        let mut mac = HmacSha512::new_from_slice(self.hash_secret.as_bytes())
            .map_err(|e| format!("Invalid HMAC key: {}", e))?;
        mac.update(hash_data.as_bytes());
        let result = mac.finalize();
        let secure_hash = hex::encode(result.into_bytes());

        query.push_str(&format!("&vnp_SecureHash={}", secure_hash));
        Ok(format!("{}?{}", self.payment_url, query))
    }

    pub fn verify_return(&self, query_params: &std::collections::HashMap<String, String>) -> (bool, Option<String>) {
        let vnp_secure_hash = match query_params.get("vnp_SecureHash") {
            Some(h) if !h.is_empty() => h,
            _ => return (false, None),
        };

        let mut filtered = BTreeMap::new();
        for (k, v) in query_params {
            if k.starts_with("vnp_") && k != "vnp_SecureHash" && k != "vnp_SecureHashType" && !v.is_empty() {
                filtered.insert(k.as_str(), v.as_str());
            }
        }

        let mut hash_data = String::new();
        let mut first = true;
        for (k, v) in &filtered {
            let enc_k = encode(k);
            let enc_v = encode(v);
            if !first {
                hash_data.push('&');
            }
            first = false;
            hash_data.push_str(&format!("{}={}", enc_k, enc_v));
        }

        let Ok(mut mac) = HmacSha512::new_from_slice(self.hash_secret.as_bytes()) else {
            return (false, None);
        };
        mac.update(hash_data.as_bytes());
        let calculated = hex::encode(mac.finalize().into_bytes());

        let is_valid = calculated.eq_ignore_ascii_case(vnp_secure_hash);
        let resp_code = query_params.get("vnp_ResponseCode").cloned();
        (is_valid, resp_code)
    }
}
