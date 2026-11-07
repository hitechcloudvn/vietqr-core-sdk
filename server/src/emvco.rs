use anyhow::{bail, Result};
use serde::{Deserialize, Serialize};

pub fn format_crc16(data: &[u8]) -> String {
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
    format!("{:04X}", crc)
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

pub fn sanitize_vietqr_memo(memo: &str, max_len: usize) -> String {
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

pub fn sanitize_vietqr_name(name: &str) -> String {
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

pub fn sanitize_vietqr_account(account: &str) -> String {
    account
        .chars()
        .filter(|c| c.is_ascii_alphanumeric())
        .collect()
}

pub fn bank_code_to_bin(code: &str) -> Option<&'static str> {
    match code.trim().to_ascii_uppercase().as_str() {
        "ICB" | "VIETINBANK" | "970415" => Some("970415"),
        "VCB" | "VIETCOMBANK" | "970436" => Some("970436"),
        "BIDV" | "970418" => Some("970418"),
        "VBA" | "AGRIBANK" | "970405" => Some("970405"),
        "OCB" | "970448" => Some("970448"),
        "MB" | "MBB" | "MBBANK" | "970422" => Some("970422"),
        "TCB" | "TECHCOMBANK" | "970407" => Some("970407"),
        "ACB" | "970416" => Some("970416"),
        "VPB" | "VPBANK" | "970432" => Some("970432"),
        "TPB" | "TPBANK" | "970423" => Some("970423"),
        "STB" | "SACOMBANK" | "970403" => Some("970403"),
        "HDB" | "HDBANK" | "970437" => Some("970437"),
        "VCCB" | "BVBANK" | "BANVIET" | "970454" => Some("970454"),
        "SCB" | "970429" => Some("970429"),
        "VIB" | "970441" => Some("970441"),
        "SHB" | "970443" => Some("970443"),
        "EIB" | "EXIMBANK" | "970431" => Some("970431"),
        "MSB" | "970426" => Some("970426"),
        "CAKE" | "546034" => Some("546034"),
        "UBANK" | "546035" => Some("546035"),
        "TIMO" | "963388" => Some("963388"),
        "VTLMONEY" | "VIETTELMONEY" | "971005" => Some("971005"),
        "VNPTMONEY" | "971011" => Some("971011"),
        "SGICB" | "SAIGONBANK" | "970400" => Some("970400"),
        "BAB" | "BACABANK" | "970409" => Some("970409"),
        "PVCB" | "PVCOMBANK" | "970412" => Some("970412"),
        "NCB" | "970419" => Some("970419"),
        "SHBVN" | "SHINHAN" | "SHINHANBANK" | "970424" => Some("970424"),
        "ABB" | "ABBANK" | "970425" => Some("970425"),
        "VAB" | "VIETABANK" | "970427" => Some("970427"),
        "NAB" | "NAMABANK" | "970428" => Some("970428"),
        "PGB" | "PGBANK" | "970430" => Some("970430"),
        "VIETBANK" | "970433" => Some("970433"),
        "BVB" | "BAOVIET" | "BAOVIETBANK" | "970438" => Some("970438"),
        "SEAB" | "SEABANK" | "970440" => Some("970440"),
        "COOPBANK" | "970446" => Some("970446"),
        "LPB" | "LPBANK" | "970449" => Some("970449"),
        "KLB" | "KIENLONGBANK" | "970452" => Some("970452"),
        "KBANK" | "KASIKORN" | "668888" => Some("668888"),
        "MOMO" | "971025" => Some("971025"),
        "ZALOPAY" | "971101" => Some("971101"),
        _ => None,
    }
}

pub fn normalize_bank_code_for_qr(raw: &str) -> &'static str {
    match raw.trim().to_ascii_uppercase().as_str() {
        "TPB" | "TPBANK" | "970423" => "TPB",
        "VCB" | "VIETCOMBANK" | "970436" => "VCB",
        "MB" | "MBB" | "MBBANK" | "970422" => "MB",
        "TCB" | "TECHCOMBANK" | "970407" => "TCB",
        "BIDV" | "970418" => "BIDV",
        "VPB" | "VPBANK" | "970432" => "VPB",
        "ACB" | "970416" => "ACB",
        "ICB" | "VIETINBANK" | "970415" => "ICB",
        "VBA" | "AGRIBANK" | "970405" => "VBA",
        "OCB" | "970448" => "OCB",
        "STB" | "SACOMBANK" | "970403" => "STB",
        "HDB" | "HDBANK" | "970437" => "HDB",
        "SHB" | "970443" => "SHB",
        "VIB" | "970441" => "VIB",
        "MSB" | "970426" => "MSB",
        "EIB" | "EXIMBANK" | "970431" => "EIB",
        "CAKE" | "546034" => "CAKE",
        "TIMO" | "963388" => "TIMO",
        "SEAB" | "SEABANK" | "970440" => "SEAB",
        "LPB" | "LPBANK" | "970449" => "LPB",
        "MOMO" | "971025" => "MOMO",
        "ZALOPAY" | "971101" => "ZALOPAY",
        _ => "OTHER",
    }
}

pub fn bank_display_name(code: &str) -> &'static str {
    match code.trim().to_ascii_uppercase().as_str() {
        "TPB" => "TPBank",
        "VCB" => "Vietcombank",
        "MB" => "MBBank",
        "TCB" => "Techcombank",
        "BIDV" => "BIDV",
        "VPB" => "VPBank",
        "ACB" => "ACB",
        "ICB" => "VietinBank",
        "VBA" => "Agribank",
        "OCB" => "OCB",
        "STB" => "Sacombank",
        "HDB" => "HDBank",
        "SHB" => "SHB",
        "VIB" => "VIB",
        "MSB" => "MSB",
        "EIB" => "Eximbank",
        "CAKE" => "CAKE by VPBank",
        "TIMO" => "Timo",
        "SEAB" => "SeABank",
        "LPB" => "LPBank",
        "MOMO" => "MoMo",
        "ZALOPAY" => "ZaloPay",
        _ => "Ngân hàng",
    }
}

pub fn detect_qr_center_label(bank_code: &str) -> &'static str {
    match normalize_bank_code_for_qr(bank_code) {
        "TPB" => "TPB",
        "VCB" => "VCB",
        "MB" => "MB",
        "TCB" => "TCB",
        "BIDV" => "BIDV",
        "VPB" => "VPB",
        "ACB" => "ACB",
        "ICB" => "CTG",
        "VBA" => "VBA",
        "OCB" => "OCB",
        "STB" => "STB",
        "HDB" => "HDB",
        "SHB" => "SHB",
        "VIB" => "VIB",
        "MSB" => "MSB",
        "EIB" => "EIB",
        "CAKE" => "CAKE",
        "TIMO" => "TIMO",
        "SEAB" => "SEAB",
        "LPB" => "LPB",
        "MOMO" => "MOMO",
        "ZALOPAY" => "ZALO",
        _ => "QR",
    }
}

pub fn qr_center_badge_brand_color(bank_code: &str) -> (u8, u8, u8) {
    match normalize_bank_code_for_qr(bank_code) {
        "TPB" => (123, 44, 191),
        "VCB" => (0, 104, 55),
        "MB" => (0, 48, 135),
        "TCB" => (227, 24, 55),
        "BIDV" => (0, 107, 84),
        "VPB" => (0, 138, 77),
        "ACB" => (0, 102, 204),
        "ICB" => (0, 75, 141),
        "VBA" => (166, 25, 46),
        "OCB" => (0, 142, 68),
        "STB" => (0, 74, 153),
        "HDB" => (237, 28, 36),
        "MOMO" => (165, 0, 100),
        "ZALOPAY" => (0, 104, 255),
        _ => (15, 23, 42),
    }
}

pub fn format_bank_account_spaced(account: &str, full_acc: bool) -> String {
    let clean = sanitize_vietqr_account(account);
    let len = clean.len();
    if len <= 4 {
        return clean;
    }
    let display_str = if !full_acc && len > 8 {
        format!("{}****{}", &clean[..3], &clean[len - 3..])
    } else {
        clean
    };
    let mut out = String::with_capacity(display_str.len() + 4);
    let chunk_size = match display_str.len() {
        8..=11 => 3,
        _ => 4,
    };
    for (i, c) in display_str.chars().enumerate() {
        if i > 0 && i % chunk_size == 0 {
            out.push(' ');
        }
        out.push(c);
    }
    out
}

pub fn format_vnd_amount(amount: i64) -> String {
    if amount <= 0 {
        return String::new();
    }
    let s = amount.to_string();
    let mut out = String::with_capacity(s.len() + s.len() / 3 + 4);
    let bytes = s.as_bytes();
    let len = bytes.len();
    for (i, &b) in bytes.iter().enumerate() {
        if i > 0 && (len - i) % 3 == 0 {
            out.push('.');
        }
        out.push(b as char);
    }
    out.push_str(" VND");
    out
}

fn tlv(tag: &str, val: &str) -> String {
    format!("{}{:02}{}", tag, val.len(), val)
}

pub fn build_vietqr_payload(
    bank_or_bin: &str,
    account: &str,
    amount: i64,
    memo: Option<&str>,
    account_name: Option<&str>,
) -> Result<String> {
    build_vietqr_payload_with_service(bank_or_bin, account, amount, memo, account_name, None)
}

pub fn build_vietqr_payload_with_service(
    bank_or_bin: &str,
    account: &str,
    amount: i64,
    memo: Option<&str>,
    account_name: Option<&str>,
    service_code: Option<&str>,
) -> Result<String> {
    let bin = bank_code_to_bin(bank_or_bin)
        .or_else(|| {
            let digits: String = bank_or_bin.chars().filter(|c| c.is_ascii_digit()).collect();
            if digits.len() == 6 { Some(bank_or_bin) } else { None }
        })
        .ok_or_else(|| anyhow::anyhow!("Unknown Bank BIN or Code: '{}'", bank_or_bin))?;

    let clean_acc = sanitize_vietqr_account(account);
    if clean_acc.is_empty() {
        bail!("Account number cannot be empty");
    }

    let svc = match service_code.unwrap_or("QRIBFTTA").trim().to_ascii_uppercase().as_str() {
        "QRIBFTTC" | "CARD" => "QRIBFTTC",
        _ => "QRIBFTTA",
    };

    let sub_acc = format!("{}{}", tlv("00", bin), tlv("01", &clean_acc));
    let tag38 = format!(
        "{}{}{}",
        tlv("00", "A000000727"),
        tlv("01", &sub_acc),
        tlv("02", svc)
    );

    let mut buf = String::with_capacity(512);
    buf.push_str(&tlv("00", "01"));
    buf.push_str(&tlv("01", if amount > 0 { "12" } else { "11" }));
    buf.push_str(&tlv("38", &tag38));
    buf.push_str(&tlv("53", "704"));

    if amount > 0 {
        buf.push_str(&tlv("54", &amount.to_string()));
    }

    buf.push_str(&tlv("58", "VN"));

    if let Some(name) = account_name {
        let clean_name = sanitize_vietqr_name(name);
        if !clean_name.is_empty() {
            buf.push_str(&tlv("59", &clean_name));
        }
    }

    if let Some(m) = memo {
        let clean_memo = sanitize_vietqr_memo(m, 50);
        if !clean_memo.is_empty() {
            buf.push_str(&tlv("62", &tlv("08", &clean_memo)));
        }
    }

    buf.push_str("6304");
    let crc = format_crc16(buf.as_bytes());
    buf.push_str(&crc);

    Ok(buf)
}

#[derive(Debug, Serialize, Deserialize)]
pub struct DecodedVietQr {
    pub is_valid: bool,
    pub bin: Option<String>,
    pub account: Option<String>,
    pub amount: Option<i64>,
    pub memo: Option<String>,
    pub merchant_name: Option<String>,
    pub merchant_city: Option<String>,
    pub mcc: Option<String>,
    pub point_of_initiation: Option<String>,
    pub terminal_id: Option<String>,
    pub reference_label: Option<String>,
    pub currency: Option<String>,
    pub country: Option<String>,
    pub service_code: Option<String>,
    pub raw_crc: Option<String>,
    pub expected_crc: Option<String>,
}

pub fn decode_vietqr_payload(payload: &str) -> DecodedVietQr {
    let trimmed = payload.trim();
    if trimmed.len() < 8 {
        return DecodedVietQr {
            is_valid: false,
            bin: None,
            account: None,
            amount: None,
            memo: None,
            merchant_name: None,
            merchant_city: None,
            mcc: None,
            point_of_initiation: None,
            terminal_id: None,
            reference_label: None,
            currency: None,
            country: None,
            service_code: None,
            raw_crc: None,
            expected_crc: None,
        };
    }

    let data_len = trimmed.len() - 4;
    let expected_crc = format_crc16(trimmed[..data_len].as_bytes());
    let raw_crc = trimmed[data_len..].to_string();
    let is_valid = raw_crc.eq_ignore_ascii_case(&expected_crc);

    let mut bin = None;
    let mut account = None;
    let mut amount = None;
    let mut memo = None;
    let mut merchant_name = None;
    let mut merchant_city = None;
    let mut mcc = None;
    let mut point_of_initiation = None;
    let mut terminal_id = None;
    let mut reference_label = None;
    let mut currency = None;
    let mut country = None;
    let mut service_code = None;

    let mut idx = 0;
    let bytes = trimmed.as_bytes();
    while idx + 4 <= data_len {
        let tag = std::str::from_utf8(&bytes[idx..idx + 2]).unwrap_or("");
        let len_str = std::str::from_utf8(&bytes[idx + 2..idx + 4]).unwrap_or("0");
        let len: usize = len_str.parse().unwrap_or(0);
        let val_start = idx + 4;
        let val_end = val_start + len;
        if val_end > data_len {
            break;
        }
        let val = std::str::from_utf8(&bytes[val_start..val_end]).unwrap_or("");

        match tag {
            "01" => point_of_initiation = Some(val.to_string()),
            "26" | "38" => {
                // Parse sub-TLVs in Tag 26 / 38
                let mut sub_idx = 0;
                let sub_bytes = val.as_bytes();
                while sub_idx + 4 <= sub_bytes.len() {
                    let stag = std::str::from_utf8(&sub_bytes[sub_idx..sub_idx + 2]).unwrap_or("");
                    let slen: usize = std::str::from_utf8(&sub_bytes[sub_idx + 2..sub_idx + 4]).unwrap_or("0").parse().unwrap_or(0);
                    let sstart = sub_idx + 4;
                    let send = sstart + slen;
                    if send > sub_bytes.len() { break; }
                    let sval = std::str::from_utf8(&sub_bytes[sstart..send]).unwrap_or("");

                    if stag == "01" {
                        // Consumer account info: 00(BIN) + 01(ACC)
                        let mut acc_idx = 0;
                        let acc_bytes = sval.as_bytes();
                        while acc_idx + 4 <= acc_bytes.len() {
                            let atag = std::str::from_utf8(&acc_bytes[acc_idx..acc_idx + 2]).unwrap_or("");
                            let alen: usize = std::str::from_utf8(&acc_bytes[acc_idx + 2..acc_idx + 4]).unwrap_or("0").parse().unwrap_or(0);
                            let astart = acc_idx + 4;
                            let aend = astart + alen;
                            if aend > acc_bytes.len() { break; }
                            let aval = std::str::from_utf8(&acc_bytes[astart..aend]).unwrap_or("");
                            if atag == "00" { bin = Some(aval.to_string()); }
                            if atag == "01" { account = Some(aval.to_string()); }
                            acc_idx = aend;
                        }
                    } else if stag == "02" {
                        service_code = Some(sval.to_string());
                    }
                    sub_idx = send;
                }
            }
            "52" => mcc = Some(val.to_string()),
            "53" => currency = Some(val.to_string()),
            "54" => amount = val.parse().ok(),
            "58" => country = Some(val.to_string()),
            "59" => merchant_name = Some(val.to_string()),
            "60" => merchant_city = Some(val.to_string()),
            "62" => {
                let mut midx = 0;
                let mbytes = val.as_bytes();
                while midx + 4 <= mbytes.len() {
                    let mtag = std::str::from_utf8(&mbytes[midx..midx + 2]).unwrap_or("");
                    let mlen: usize = std::str::from_utf8(&mbytes[midx + 2..midx + 4]).unwrap_or("0").parse().unwrap_or(0);
                    let mstart = midx + 4;
                    let mend = mstart + mlen;
                    if mend > mbytes.len() { break; }
                    let mval = std::str::from_utf8(&mbytes[mstart..mend]).unwrap_or("");
                    match mtag {
                        "01" => reference_label = Some(mval.to_string()),
                        "05" => reference_label = Some(mval.to_string()),
                        "07" => terminal_id = Some(mval.to_string()),
                        "08" => memo = Some(mval.to_string()),
                        _ => {}
                    }
                    midx = mend;
                }
            }
            _ => {}
        }
        idx = val_end;
    }

    DecodedVietQr {
        is_valid,
        bin,
        account,
        amount,
        memo,
        merchant_name,
        merchant_city,
        mcc,
        point_of_initiation,
        terminal_id,
        reference_label,
        currency,
        country,
        service_code,
        raw_crc: Some(raw_crc),
        expected_crc: Some(expected_crc),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_build_and_decode_vietqr_account_and_card() {
        // Test account transfer (QRIBFTTA)
        let payload_acc = build_vietqr_payload("970422", "0352350917", 50000, Some("Coffee"), Some("Nguyen Van A"))
            .expect("build payload account");
        let decoded_acc = decode_vietqr_payload(&payload_acc);
        assert!(decoded_acc.is_valid);
        assert_eq!(decoded_acc.bin.as_deref(), Some("970422"));
        assert_eq!(decoded_acc.account.as_deref(), Some("0352350917"));
        assert_eq!(decoded_acc.amount, Some(50000));
        assert_eq!(decoded_acc.service_code.as_deref(), Some("QRIBFTTA"));

        // Test card transfer (QRIBFTTC)
        let payload_card = build_vietqr_payload_with_service("VCB", "9704361234567890", 100000, Some("Card Pay"), None, Some("QRIBFTTC"))
            .expect("build payload card");
        let decoded_card = decode_vietqr_payload(&payload_card);
        assert!(decoded_card.is_valid);
        assert_eq!(decoded_card.bin.as_deref(), Some("970436"));
        assert_eq!(decoded_card.account.as_deref(), Some("9704361234567890"));
        assert_eq!(decoded_card.service_code.as_deref(), Some("QRIBFTTC"));
    }
}
