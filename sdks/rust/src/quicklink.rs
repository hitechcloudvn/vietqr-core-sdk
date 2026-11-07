use urlencoding::encode;
use crate::banks::normalize_to_bin;

pub fn generate_quicklink(
    base_url: Option<&str>,
    bank_bin_or_code: &str,
    account: &str,
    template: Option<&str>,
    amount: u64,
    memo: Option<&str>,
    account_name: Option<&str>,
) -> String {
    let base = base_url.unwrap_or("/image").trim_end_matches('/');
    let bin = normalize_to_bin(bank_bin_or_code);
    let tpl = template.unwrap_or("compact2");

    let mut url = format!("{}/{}-{}-{}.png", base, bin, account, tpl);
    let mut has_param = false;

    if amount > 0 {
        url.push_str(&format!("?amount={}", amount));
        has_param = true;
    }

    if let Some(m) = memo {
        if !m.trim().is_empty() {
            url.push(if has_param { '&' } else { '?' });
            url.push_str(&format!("addInfo={}", encode(m.trim())));
            has_param = true;
        }
    }

    if let Some(n) = account_name {
        if !n.trim().is_empty() {
            url.push(if has_param { '&' } else { '?' });
            url.push_str(&format!("accountName={}", encode(n.trim())));
        }
    }

    url
}
