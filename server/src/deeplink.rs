use serde::{Deserialize, Serialize};
use urlencoding::encode;
use crate::emvco::{normalize_bank_code_for_qr, sanitize_vietqr_account, sanitize_vietqr_name};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct BankAppDeeplinkSpec {
    #[serde(rename = "appId")]
    pub app_id: String,
    #[serde(rename = "appName")]
    pub app_name: String,
    #[serde(rename = "bankName")]
    pub bank_name: String,
    #[serde(rename = "bankCode")]
    pub bank_code: String,
    pub bin: String,
    #[serde(rename = "iosScheme")]
    pub ios_scheme: Option<String>,
    #[serde(rename = "androidIntentHost")]
    pub android_intent_host: String,
    #[serde(rename = "androidScheme")]
    pub android_scheme: String,
    #[serde(rename = "androidPackage")]
    pub android_package: String,
    pub autofill: bool,
}

pub static DEEPLINKS_JSON: &str = include_str!("../assets/deeplinks.json");

pub fn get_all_deeplinks() -> Vec<BankAppDeeplinkSpec> {
    serde_json::from_str(DEEPLINKS_JSON).unwrap_or_default()
}

pub fn find_bank_app_deeplink(app_id: &str) -> Option<BankAppDeeplinkSpec> {
    let clean = app_id.trim().to_ascii_lowercase();
    get_all_deeplinks().into_iter().find(|s| {
        s.app_id.eq_ignore_ascii_case(&clean)
            || s.bank_code.eq_ignore_ascii_case(&clean)
            || s.bin == clean
    })
}

pub fn build_android_intent_uri(spec: &BankAppDeeplinkSpec, fallback_url: &str) -> String {
    format!(
        "intent://{host}#Intent;scheme={scheme};package={pkg};S.browser_fallback_url={fb};end",
        host = spec.android_intent_host,
        scheme = spec.android_scheme,
        pkg = spec.android_package,
        fb = encode(fallback_url),
    )
}

pub fn parse_ba_param(ba: &str) -> Option<(String, String)> {
    let (acc_raw, bank_raw) = ba.trim().split_once('@')?;
    let clean_acc = sanitize_vietqr_account(acc_raw);
    let bank_norm = normalize_bank_code_for_qr(bank_raw);
    if clean_acc.is_empty() || bank_norm.is_empty() {
        return None;
    }
    Some((clean_acc, bank_norm.to_string()))
}

pub fn bank_app_launch_url_for_app(
    public_origin: Option<&str>,
    target_app_id: &str,
    receiving_bank_code: &str,
    receiving_account: &str,
    amount: i64,
    memo: Option<&str>,
    account_name: Option<&str>,
) -> Option<String> {
    let spec = find_bank_app_deeplink(target_app_id)?;
    let clean_acc = sanitize_vietqr_account(receiving_account);
    if clean_acc.is_empty() {
        return None;
    }
    let receiving_norm = normalize_bank_code_for_qr(receiving_bank_code).to_ascii_lowercase();
    let base = public_origin.unwrap_or("").trim_end_matches('/');

    let mut hub_url = format!(
        "{base}/qr/pay?app={app}&ba={acc}@{bank}&am={am}",
        app = spec.app_id,
        acc = encode(&clean_acc),
        bank = encode(&receiving_norm),
        am = amount.max(0)
    );
    if let Some(m) = memo {
        if !m.trim().is_empty() {
            hub_url.push_str("&tn=");
            hub_url.push_str(&encode(m.trim()));
        }
    }
    if let Some(n) = account_name {
        let clean_n = sanitize_vietqr_name(n);
        if !clean_n.is_empty() {
            hub_url.push_str("&bn=");
            hub_url.push_str(&encode(&clean_n));
        }
    }
    Some(hub_url)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_get_all_deeplinks_loads_successfully() {
        let links = get_all_deeplinks();
        assert!(!links.is_empty(), "Deeplinks should not be empty");
        assert!(links.len() >= 40, "Should have at least 40 bank apps");

        let vcb = find_bank_app_deeplink("vcb");
        assert!(vcb.is_some());
        assert_eq!(vcb.unwrap().bank_code, "VCB");

        let mb = find_bank_app_deeplink("970422");
        assert!(mb.is_some());
        assert_eq!(mb.unwrap().app_id, "mb");
    }
}
