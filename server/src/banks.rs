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

pub static BANKS_JSON: &str = include_str!("../assets/banks.json");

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

pub fn normalize_search_text(val: &str) -> String {
    let unaccented = crate::emvco::strip_vietnamese_accents(val);
    let mut out = String::with_capacity(unaccented.len());
    for c in unaccented.chars() {
        if c.is_alphanumeric() {
            out.push(c.to_ascii_lowercase());
        } else {
            out.push(' ');
        }
    }
    out.split_whitespace().collect::<Vec<_>>().join(" ")
}

pub fn filter_banks(query: &str, limit: usize) -> Vec<BankInfo> {
    let needle = normalize_search_text(query);
    let all = get_all_banks();

    if needle.is_empty() {
        return all.into_iter().take(limit).collect();
    }

    let mut scored: Vec<(u8, usize, BankInfo)> = all
        .into_iter()
        .enumerate()
        .filter_map(|(idx, bank)| {
            let fields = [
                normalize_search_text(&bank.short_name),
                normalize_search_text(&bank.code),
                normalize_search_text(&bank.name),
                normalize_search_text(&bank.bin),
            ];

            let mut best_score: Option<u8> = None;

            for f in &fields {
                if f == &needle {
                    best_score = Some(0);
                    break;
                }
                if f.starts_with(&needle) {
                    best_score = Some(best_score.map_or(1, |s| s.min(1)));
                }
                for word in f.split(' ') {
                    if word.starts_with(&needle) {
                        best_score = Some(best_score.map_or(2, |s| s.min(2)));
                    }
                }
                if f.contains(&needle) {
                    best_score = Some(best_score.map_or(3, |s| s.min(3)));
                }
            }

            best_score.map(|score| (score, idx, bank))
        })
        .collect();

    scored.sort_by(|a, b| {
        if a.0 != b.0 {
            a.0.cmp(&b.0)
        } else {
            a.2.short_name.cmp(&b.2.short_name).then_with(|| a.1.cmp(&b.1))
        }
    });

    scored.into_iter().take(limit).map(|item| item.2).collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_filter_banks_prefix_search() {
        // Exact match
        let mb = filter_banks("MB", 5);
        assert!(!mb.is_empty());
        assert_eq!(mb[0].short_name.to_ascii_uppercase(), "MBBANK");

        // BIN search
        let by_bin = filter_banks("970422", 5);
        assert!(!by_bin.is_empty());
        assert_eq!(by_bin[0].bin, "970422");

        // Prefix on name or shortName
        let vietcom = filter_banks("Vietcom", 5);
        assert!(!vietcom.is_empty());
        assert!(vietcom[0].short_name.contains("Vietcombank") || vietcom[0].name.contains("Vietcombank"));

        // Unaccented search
        let tech = filter_banks("Ky thuong", 5);
        assert!(!tech.is_empty());
        assert!(tech[0].short_name.contains("Techcombank") || tech[0].name.contains("Kỹ Thương"));
    }
}
