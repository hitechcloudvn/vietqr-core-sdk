use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct BankInfo {
    pub id: Option<u32>,
    pub name: String,
    pub code: String,
    pub bin: String,
    #[serde(rename = "shortName")]
    pub short_name: String,
    pub logo: Option<String>,
    #[serde(rename = "transferSupported")]
    pub transfer_supported: Option<u8>,
    #[serde(rename = "lookupSupported")]
    pub lookup_supported: Option<u8>,
    #[serde(rename = "swiftCode")]
    pub swift_code: Option<String>,
}

pub static BANKS_JSON: &str = include_str!("../../../data/banks.json");

pub fn get_all_banks() -> Vec<BankInfo> {
    serde_json::from_str(BANKS_JSON).unwrap_or_default()
}

pub fn find_bank(code_or_bin: &str) -> Option<BankInfo> {
    let clean = code_or_bin.trim().to_ascii_lowercase();
    get_all_banks().into_iter().find(|b| {
        b.bin.eq_ignore_ascii_case(&clean)
            || b.code.eq_ignore_ascii_case(&clean)
            || b.short_name.eq_ignore_ascii_case(&clean)
    })
}

pub fn normalize_to_bin(code_or_bin: &str) -> String {
    if let Some(b) = find_bank(code_or_bin) {
        b.bin
    } else {
        code_or_bin.trim().to_string()
    }
}
