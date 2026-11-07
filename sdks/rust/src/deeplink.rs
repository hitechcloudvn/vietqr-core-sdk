use serde::{Deserialize, Serialize};
use urlencoding::encode;
use crate::banks::normalize_to_bin;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct BankAppDeeplink {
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

pub static DEEPLINKS_JSON: &str = include_str!("../../../data/deeplinks.json");

pub fn get_all_deeplinks() -> Vec<BankAppDeeplink> {
    serde_json::from_str(DEEPLINKS_JSON).unwrap_or_default()
}

pub fn find_deeplink_app(app_id: &str) -> Option<BankAppDeeplink> {
    let clean = app_id.trim().to_ascii_lowercase();
    get_all_deeplinks().into_iter().find(|d| {
        d.app_id.eq_ignore_ascii_case(&clean)
            || d.bank_code.eq_ignore_ascii_case(&clean)
            || d.bin == clean
    })
}

pub fn generate_deeplink_url(
    app_id: &str,
    bank_bin_or_code: &str,
    account: &str,
    amount: u64,
    memo: Option<&str>,
    for_ios: bool,
) -> Option<String> {
    let app = find_deeplink_app(app_id)?;
    let bin = normalize_to_bin(bank_bin_or_code);

    if for_ios {
        if let Some(ref scheme) = app.ios_scheme {
            if app.app_id == "mb" {
                return Some(format!(
                    "{}transfer?bank={}&acc={}&amount={}",
                    scheme, bin, account, amount
                ));
            } else if app.app_id == "bidv" {
                return Some(format!(
                    "{}payment?bank={}&acc={}&amount={}",
                    scheme, bin, account, amount
                ));
            } else {
                return Some(scheme.clone());
            }
        }
    }

    let fallback = format!(
        "/qr/pay?app={}&ba={}@{}&am={}&tn={}",
        app.app_id,
        encode(account),
        encode(&bin),
        amount,
        memo.map(encode).unwrap_or_default()
    );

    let intent = format!(
        "intent://{}#Intent;scheme={};package={};S.browser_fallback_url={};end",
        app.android_intent_host,
        app.android_scheme,
        app.android_package,
        encode(&fallback)
    );
    Some(intent)
}
