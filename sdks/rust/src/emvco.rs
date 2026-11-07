pub const NAPAS_AID: &str = "A000000727";
pub const SERVICE_ACCOUNT: &str = "QRIBFTTA";
pub const SERVICE_CARD: &str = "QRIBFTTC";
pub const DEFAULT_CURRENCY: &str = "704"; // VND
pub const DEFAULT_COUNTRY: &str = "VN";

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ServiceType {
    Account,
    Card,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum VietQrType {
    Static = 11,
    Dynamic = 12,
}

#[derive(Debug, Clone)]
pub struct VietQrRequest {
    pub bank_bin: String,
    pub account_number: String,
    pub amount: u64,
    pub memo: Option<String>,
    pub account_name: Option<String>,
    pub service_type: ServiceType,
}

impl VietQrRequest {
    pub fn new(bank_bin: impl Into<String>, account_number: impl Into<String>) -> Self {
        Self {
            bank_bin: bank_bin.into(),
            account_number: account_number.into(),
            amount: 0,
            memo: None,
            account_name: None,
            service_type: ServiceType::Account,
        }
    }

    pub fn amount(mut self, amt: u64) -> Self {
        self.amount = amt;
        self
    }

    pub fn memo(mut self, text: impl Into<String>) -> Self {
        self.memo = Some(text.into());
        self
    }

    pub fn account_name(mut self, name: impl Into<String>) -> Self {
        self.account_name = Some(name.into());
        self
    }

    pub fn service_type(mut self, st: ServiceType) -> Self {
        self.service_type = st;
        self
    }
}

/// Calculate CRC16-CCITT (False / Init 0xFFFF / Poly 0x1021)
pub fn crc16(data: &[u8]) -> u16 {
    let mut crc: u16 = 0xFFFF;
    for &byte in data {
        crc ^= (byte as u16) << 8;
        for _ in 0..8 {
            if (crc & 0x8000) != 0 {
                crc = (crc << 1) ^ 0x1021;
            } else {
                crc <<= 1;
            }
        }
    }
    crc
}

pub fn crc16_hex(data: &[u8]) -> String {
    format!("{:04X}", crc16(data))
}

pub fn strip_vietnamese_accents(s: &str) -> String {
    let mut out = String::with_capacity(s.len());
    for c in s.chars() {
        let mapped = match c {
            'a' | 'á' | 'à' | 'ả' | 'ã' | 'ạ' | 'ă' | 'ắ' | 'ằ' | 'ẳ' | 'ẵ' | 'ặ' | 'â' | 'ấ'
            | 'ầ' | 'ẩ' | 'ẫ' | 'ậ' => 'a',
            'A' | 'Á' | 'À' | 'Ả' | 'Ã' | 'Ạ' | 'Ă' | 'Ắ' | 'Ằ' | 'Ẳ' | 'Ẵ' | 'Ặ' | 'Â' | 'Ấ'
            | 'Ầ' | 'Ẩ' | 'Ẫ' | 'Ậ' => 'A',
            'd' | 'đ' => 'd',
            'D' | 'Đ' => 'D',
            'e' | 'é' | 'è' | 'ẻ' | 'ẽ' | 'ẹ' | 'ê' | 'ế' | 'ề' | 'ể' | 'ễ' | 'ệ' => 'e',
            'E' | 'É' | 'È' | 'Ẻ' | 'Ẽ' | 'Ẹ' | 'Ê' | 'Ế' | 'Ề' | 'Ể' | 'Ễ' | 'Ệ' => 'E',
            'i' | 'í' | 'ì' | 'ỉ' | 'ĩ' | 'ị' => 'i',
            'I' | 'Í' | 'Ì' | 'Ỉ' | 'Ĩ' | 'Ị' => 'I',
            'o' | 'ó' | 'ò' | 'ỏ' | 'õ' | 'ọ' | 'ô' | 'ố' | 'ồ' | 'ổ' | 'ỗ' | 'ộ' | 'ơ' | 'ớ'
            | 'ờ' | 'ở' | 'ỡ' | 'ợ' => 'o',
            'O' | 'Ó' | 'Ò' | 'Ỏ' | 'Õ' | 'Ọ' | 'Ô' | 'Ố' | 'Ồ' | 'Ổ' | 'Ỗ' | 'Ộ' | 'Ơ' | 'Ớ'
            | 'Ờ' | 'Ở' | 'Ỡ' | 'Ợ' => 'O',
            'u' | 'ú' | 'ù' | 'ủ' | 'ũ' | 'ụ' | 'ư' | 'ứ' | 'ừ' | 'ử' | 'ữ' | 'ự' => 'u',
            'U' | 'Ú' | 'Ù' | 'Ủ' | 'Ũ' | 'Ụ' | 'Ư' | 'Ứ' | 'Ừ' | 'Ử' | 'Ữ' | 'Ự' => 'U',
            'y' | 'ý' | 'ỳ' | 'ỷ' | 'ỹ' | 'ỵ' => 'y',
            'Y' | 'Ý' | 'Ỳ' | 'Ỷ' | 'Ỹ' | 'Ỵ' => 'Y',
            other => other,
        };
        out.push(mapped);
    }
    out
}

pub fn sanitize_memo(memo: &str, max_len: usize) -> String {
    let unaccented = strip_vietnamese_accents(memo);
    let mut cleaned = String::with_capacity(unaccented.len());
    for c in unaccented.chars() {
        if c.is_ascii_alphanumeric() || c == ' ' || c == '-' || c == '_' {
            cleaned.push(c);
        }
    }
    let words: Vec<&str> = cleaned.split_whitespace().collect();
    let joined = words.join(" ");
    let limit = max_len.clamp(1, 50);
    if joined.len() > limit {
        joined[..limit].trim_end().to_string()
    } else {
        joined
    }
}

pub fn sanitize_name(name: &str) -> String {
    let unaccented = strip_vietnamese_accents(name).to_ascii_uppercase();
    let mut cleaned = String::with_capacity(unaccented.len());
    for c in unaccented.chars() {
        if c.is_ascii_alphanumeric() || c == ' ' {
            cleaned.push(c);
        }
    }
    let words: Vec<&str> = cleaned.split_whitespace().collect();
    let joined = words.join(" ");
    if joined.len() > 25 {
        joined[..25].trim_end().to_string()
    } else {
        joined
    }
}

fn tlv(tag: &str, val: &str) -> String {
    format!("{}{:02}{}", tag, val.len(), val)
}

pub fn build_payload(req: &VietQrRequest) -> Result<String, String> {
    let clean_bin: String = req.bank_bin.chars().filter(|c| c.is_ascii_digit()).collect();
    if clean_bin.len() != 6 {
        return Err(format!("Invalid Bank BIN: '{}', expected 6 digits", req.bank_bin));
    }
    let clean_acc: String = req.account_number.chars().filter(|c| c.is_ascii_alphanumeric()).collect();
    if clean_acc.is_empty() {
        return Err("Account number cannot be empty".to_string());
    }

    let sub_acc = format!("{}{}", tlv("00", &clean_bin), tlv("01", &clean_acc));
    let service_str = match req.service_type {
        ServiceType::Account => SERVICE_ACCOUNT,
        ServiceType::Card => SERVICE_CARD,
    };
    let tag38 = format!(
        "{}{}{}",
        tlv("00", NAPAS_AID),
        tlv("01", &sub_acc),
        tlv("02", service_str)
    );

    let mut buf = String::with_capacity(512);
    buf.push_str(&tlv("00", "01"));
    let init_method = if req.amount > 0 { "12" } else { "11" };
    buf.push_str(&tlv("01", init_method));
    buf.push_str(&tlv("38", &tag38));
    buf.push_str(&tlv("53", DEFAULT_CURRENCY));

    if req.amount > 0 {
        buf.push_str(&tlv("54", &req.amount.to_string()));
    }

    buf.push_str(&tlv("58", DEFAULT_COUNTRY));

    if let Some(ref name) = req.account_name {
        let clean_name = sanitize_name(name);
        if !clean_name.is_empty() {
            buf.push_str(&tlv("59", &clean_name));
        }
    }

    if let Some(ref memo) = req.memo {
        let clean_memo = sanitize_memo(memo, 50);
        if !clean_memo.is_empty() {
            let tag62 = tlv("08", &clean_memo);
            buf.push_str(&tlv("62", &tag62));
        }
    }

    buf.push_str("6304");
    let crc = crc16_hex(buf.as_bytes());
    buf.push_str(&crc);

    Ok(buf)
}

#[derive(Debug, Clone, Default, serde::Serialize, serde::Deserialize)]
pub struct DecodedVietQr {
    pub is_valid: bool,
    pub version: Option<String>,
    pub init_method: Option<String>,
    pub bin: Option<String>,
    pub account: Option<String>,
    pub amount: Option<u64>,
    pub memo: Option<String>,
    pub account_name: Option<String>,
    pub service_type: Option<String>,
    pub currency: Option<String>,
    pub country: Option<String>,
    pub merchant_name: Option<String>,
    pub merchant_city: Option<String>,
    pub terminal: Option<String>,
    pub reference: Option<String>,
    pub bill_number: Option<String>,
    pub mobile_number: Option<String>,
    pub store: Option<String>,
    pub raw_crc: Option<String>,
    pub expected_crc: Option<String>,
    pub provider_guid: Option<String>,
    pub provider_merchant_id: Option<String>,
}

pub struct TLVItem {
    pub tag: String,
    pub length: usize,
    pub value: String,
}

pub fn parse_tlv(raw: &str) -> Vec<TLVItem> {
    let mut items = Vec::new();
    let bytes = raw.as_bytes();
    let mut idx = 0;
    while idx + 4 <= bytes.len() {
        let tag = std::str::from_utf8(&bytes[idx..idx + 2]).unwrap_or("");
        let len_str = std::str::from_utf8(&bytes[idx + 2..idx + 4]).unwrap_or("0");
        let len: usize = len_str.parse().unwrap_or(0);
        let start = idx + 4;
        let end = start + len;
        if end > bytes.len() {
            break;
        }
        let val = std::str::from_utf8(&bytes[start..end]).unwrap_or("");
        items.push(TLVItem {
            tag: tag.to_string(),
            length: len,
            value: val.to_string(),
        });
        idx = end;
    }
    items
}

pub fn decode_payload(payload: &str) -> DecodedVietQr {
    let trimmed = payload.trim();
    if trimmed.len() < 8 {
        return DecodedVietQr { is_valid: false, ..Default::default() };
    }
    let data_len = trimmed.len() - 4;
    let data_part = &trimmed[..data_len];
    let raw_crc = trimmed[data_len..].to_string();
    let expected_crc = crc16_hex(data_part.as_bytes());
    let is_valid = raw_crc.eq_ignore_ascii_case(&expected_crc);

    let mut res = DecodedVietQr {
        is_valid,
        raw_crc: Some(raw_crc),
        expected_crc: Some(expected_crc),
        ..Default::default()
    };

    let root_tlvs = parse_tlv(data_part);
    for item in root_tlvs {
        match item.tag.as_str() {
            "00" => res.version = Some(item.value),
            "01" => res.init_method = Some(item.value),
            "26" | "38" => {
                let sub_tlvs = parse_tlv(&item.value);
                for sub in sub_tlvs {
                    match sub.tag.as_str() {
                        "00" => res.provider_guid = Some(sub.value),
                        "01" => {
                            if res.provider_guid.as_deref() == Some(NAPAS_AID) || item.tag == "38" {
                                let acc_tlvs = parse_tlv(&sub.value);
                                for acc in acc_tlvs {
                                    if acc.tag == "00" {
                                        res.bin = Some(acc.value);
                                    } else if acc.tag == "01" {
                                        res.account = Some(acc.value);
                                    }
                                }
                            } else {
                                res.provider_merchant_id = Some(sub.value);
                            }
                        }
                        "02" => res.service_type = Some(sub.value),
                        _ => {}
                    }
                }
            }
            "53" => res.currency = Some(item.value),
            "54" => res.amount = item.value.parse().ok(),
            "58" => res.country = Some(item.value),
            "59" => {
                res.account_name = Some(item.value.clone());
                res.merchant_name = Some(item.value);
            }
            "60" => res.merchant_city = Some(item.value),
            "62" => {
                let add_tlvs = parse_tlv(&item.value);
                for add in add_tlvs {
                    match add.tag.as_str() {
                        "01" => res.bill_number = Some(add.value),
                        "02" => res.mobile_number = Some(add.value),
                        "03" => res.store = Some(add.value),
                        "05" => res.reference = Some(add.value),
                        "07" => res.terminal = Some(add.value),
                        "08" => res.memo = Some(add.value),
                        _ => {}
                    }
                }
            }
            _ => {}
        }
    }

    res
}

pub fn verify_crc(payload: &str) -> bool {
    let trimmed = payload.trim();
    if trimmed.len() < 8 {
        return false;
    }
    let data_len = trimmed.len() - 4;
    let expected = crc16_hex(trimmed[..data_len].as_bytes());
    trimmed[data_len..].eq_ignore_ascii_case(&expected)
}

pub const VNPAY_AID: &str = "A000000775";

#[derive(Debug, Clone, Default)]
pub struct VNPayQrRequest {
    pub merchant_id: String,
    pub merchant_name: String,
    pub store: Option<String>,
    pub terminal: Option<String>,
    pub amount: u64,
    pub bill_number: Option<String>,
    pub mobile_number: Option<String>,
    pub loyalty_number: Option<String>,
    pub reference: Option<String>,
    pub customer_label: Option<String>,
    pub purpose: Option<String>,
}

impl VNPayQrRequest {
    pub fn new(merchant_id: impl Into<String>, merchant_name: impl Into<String>) -> Self {
        Self {
            merchant_id: merchant_id.into(),
            merchant_name: merchant_name.into(),
            ..Default::default()
        }
    }

    pub fn store(mut self, s: impl Into<String>) -> Self {
        self.store = Some(s.into());
        self
    }

    pub fn terminal(mut self, t: impl Into<String>) -> Self {
        self.terminal = Some(t.into());
        self
    }

    pub fn amount(mut self, a: u64) -> Self {
        self.amount = a;
        self
    }

    pub fn bill_number(mut self, b: impl Into<String>) -> Self {
        self.bill_number = Some(b.into());
        self
    }

    pub fn purpose(mut self, p: impl Into<String>) -> Self {
        self.purpose = Some(p.into());
        self
    }
}

pub fn build_vnpay_payload(req: &VNPayQrRequest) -> Result<String, String> {
    let mut buf = String::with_capacity(256);
    buf.push_str(&tlv("00", "01"));
    buf.push_str(&tlv("01", if req.amount > 0 { "12" } else { "11" }));

    let mut provider = String::new();
    provider.push_str(&tlv("00", VNPAY_AID));
    provider.push_str(&tlv("01", &req.merchant_id));
    buf.push_str(&tlv("26", &provider));

    buf.push_str(&tlv("53", DEFAULT_CURRENCY));
    if req.amount > 0 {
        buf.push_str(&tlv("54", &req.amount.to_string()));
    }
    buf.push_str(&tlv("58", DEFAULT_COUNTRY));
    if !req.merchant_name.is_empty() {
        buf.push_str(&tlv("59", &sanitize_name(&req.merchant_name)));
    }

    let mut add_data = String::new();
    if let Some(ref bill) = req.bill_number {
        add_data.push_str(&tlv("01", bill));
    }
    if let Some(ref phone) = req.mobile_number {
        add_data.push_str(&tlv("02", phone));
    }
    if let Some(ref s) = req.store {
        add_data.push_str(&tlv("03", &strip_vietnamese_accents(s)));
    }
    if let Some(ref loy) = req.loyalty_number {
        add_data.push_str(&tlv("04", loy));
    }
    if let Some(ref r) = req.reference {
        add_data.push_str(&tlv("05", r));
    }
    if let Some(ref c) = req.customer_label {
        add_data.push_str(&tlv("06", c));
    }
    if let Some(ref t) = req.terminal {
        add_data.push_str(&tlv("07", t));
    }
    if let Some(ref p) = req.purpose {
        add_data.push_str(&tlv("08", &sanitize_memo(p, 50)));
    }

    if !add_data.is_empty() {
        buf.push_str(&tlv("62", &add_data));
    }

    buf.push_str("6304");
    let crc = crc16_hex(buf.as_bytes());
    buf.push_str(&crc);
    Ok(buf)
}
