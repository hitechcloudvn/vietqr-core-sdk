use qrcode::{Color, EcLevel, QrCode};
use std::fs;
use std::path::Path;

use crate::emvco::{
    bank_display_name, detect_qr_center_label, format_bank_account_spaced, format_vnd_amount,
    normalize_bank_code_for_qr, qr_center_badge_brand_color, sanitize_vietqr_memo,
};

pub const VIETQR_LOGO_BYTES: &[u8] = include_bytes!("../assets/brand/vietqr.png");
pub const NAPAS_LOGO_BYTES: &[u8] = include_bytes!("../assets/brand/napas247.png");

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ResolvedTemplate {
    Compact2,
    Compact,
    QrOnly,
    Print,
    Loax,
    VietQrPro,
    PayOs,
}

impl ResolvedTemplate {
    /// Resolve template according to VietQR specification:
    /// - `compact2`, `compact`, `qr_only`, `print`, `loax`, `vietqr_pro`, `payos` (strict lowercase)
    /// - Custom user theme slugs (`user_*`, `custom_*`, `theme_*`) are rendered using `compact2`
    /// - Missing template uses `default_template` (`compact2` on /image, `compact` on legacy routes)
    /// - Unknown or mismatched casing defaults to `compact`
    pub fn resolve(input: Option<&str>, default_template: ResolvedTemplate) -> Self {
        let raw = match input {
            Some(s) => s.trim(),
            None => return default_template,
        };

        if raw.is_empty() {
            return default_template;
        }

        match raw {
            "compact2" => ResolvedTemplate::Compact2,
            "compact" => ResolvedTemplate::Compact,
            "qr_only" | "qronly" => ResolvedTemplate::QrOnly,
            "print" => ResolvedTemplate::Print,
            "loax" => ResolvedTemplate::Loax,
            "vietqr_pro" | "pro" => ResolvedTemplate::VietQrPro,
            "payos" => ResolvedTemplate::PayOs,
            // User custom theme slugs (custom_*, custom-*, theme_*, theme-*, user_*, user-*)
            s if s.starts_with("user_")
                || s.starts_with("user-")
                || s.starts_with("custom_")
                || s.starts_with("custom-")
                || s.starts_with("theme_")
                || s.starts_with("theme-") =>
            {
                ResolvedTemplate::Compact2
            }
            // Template không tồn tại hoặc khác hoa thường -> compact
            _ => ResolvedTemplate::Compact,
        }
    }
}

pub fn base64_encode(data: &[u8]) -> String {
    const CHARSET: &[u8; 64] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    let mut out = String::with_capacity((data.len() + 2) / 3 * 4);
    for chunk in data.chunks(3) {
        let b0 = chunk[0];
        let b1 = chunk.get(1).copied().unwrap_or(0);
        let b2 = chunk.get(2).copied().unwrap_or(0);
        let n = ((b0 as u32) << 16) | ((b1 as u32) << 8) | (b2 as u32);
        out.push(CHARSET[((n >> 18) & 63) as usize] as char);
        out.push(CHARSET[((n >> 12) & 63) as usize] as char);
        if chunk.len() > 1 {
            out.push(CHARSET[((n >> 6) & 63) as usize] as char);
        } else {
            out.push('=');
        }
        if chunk.len() > 2 {
            out.push(CHARSET[(n & 63) as usize] as char);
        } else {
            out.push('=');
        }
    }
    out
}

pub fn escape_xml(input: &str) -> String {
    let mut s = String::with_capacity(input.len());
    for c in input.chars() {
        match c {
            '&' => s.push_str("&amp;"),
            '<' => s.push_str("&lt;"),
            '>' => s.push_str("&gt;"),
            '"' => s.push_str("&quot;"),
            '\'' => s.push_str("&apos;"),
            _ => s.push(c),
        }
    }
    s
}

/// Try to load bank logo from disk and return as data URI
fn get_bank_logo_data_uri(bank_bin_or_code: &str) -> Option<String> {
    let bin = crate::emvco::normalize_bank_code_for_qr(bank_bin_or_code);
    let paths = [
        format!("server/assets/banks/{}.png", bin),
        format!("assets/banks/{}.png", bin),
        format!("server/assets/banks/{}.png", bank_bin_or_code),
        format!("assets/banks/{}.png", bank_bin_or_code),
    ];

    for p in &paths {
        if let Ok(bytes) = fs::read(Path::new(p)) {
            return Some(format!("data:image/png;base64,{}", base64_encode(&bytes)));
        }
    }
    None
}

/// Generates SVG path commands for the QR code modules (leaving center empty for logo)
fn build_qr_path(
    payload: &str,
    target_x: f32,
    target_y: f32,
    target_size: f32,
    has_center_logo: bool,
) -> (String, (f32, f32, f32)) {
    let qr = match QrCode::with_error_correction_level(payload.as_bytes(), EcLevel::Q) {
        Ok(q) => q,
        Err(_) => return (String::new(), (0.0, 0.0, 0.0)),
    };

    let modules_count = qr.width();
    let mod_size = target_size / (modules_count as f32);

    let logo_box_modules = if has_center_logo {
        ((modules_count as f32) * 0.22).round() as usize
    } else {
        0
    };
    let center_start = if has_center_logo {
        (modules_count - logo_box_modules) / 2
    } else {
        usize::MAX
    };
    let center_end = center_start + logo_box_modules;

    let mut path = String::with_capacity(32768);

    for y in 0..modules_count {
        for x in 0..modules_count {
            if has_center_logo && x >= center_start && x < center_end && y >= center_start && y < center_end {
                continue;
            }

            if qr[(x, y)] == Color::Dark {
                let mx = target_x + (x as f32) * mod_size;
                let my = target_y + (y as f32) * mod_size;
                path.push_str(&format!("M{:.2},{:.2}h{:.2}v{:.2}h-{:.2}z ", mx, my, mod_size, mod_size, mod_size));
            }
        }
    }

    let center_px = target_x + (center_start as f32) * mod_size;
    let center_py = target_y + (center_start as f32) * mod_size;
    let center_size_px = (logo_box_modules as f32) * mod_size;

    (path, (center_px, center_py, center_size_px))
}

pub fn render_vietqr_svg(
    template: ResolvedTemplate,
    bank: &str,
    account: &str,
    amount: i64,
    memo: Option<&str>,
    account_name: Option<&str>,
    payload: &str,
) -> String {
    let norm_bank = normalize_bank_code_for_qr(bank);
    let bank_name = bank_display_name(norm_bank);
    let brand_rgb = qr_center_badge_brand_color(norm_bank);
    let brand_hex = format!("#{:02X}{:02X}{:02X}", brand_rgb.0, brand_rgb.1, brand_rgb.2);
    let spaced_acc = format_bank_account_spaced(account, true);
    let clean_memo = memo.map(|m| sanitize_vietqr_memo(m, 50)).unwrap_or_default();
    let clean_name = account_name
        .map(|n| crate::emvco::sanitize_vietqr_name(n))
        .unwrap_or_default();
    let has_amount = amount > 0;
    let amount_str = if has_amount {
        format_vnd_amount(amount)
    } else {
        String::new()
    };

    let vietqr_b64 = format!("data:image/png;base64,{}", base64_encode(VIETQR_LOGO_BYTES));
    let napas_b64 = format!("data:image/png;base64,{}", base64_encode(NAPAS_LOGO_BYTES));
    let bank_logo_b64 = get_bank_logo_data_uri(bank);

    match template {
        ResolvedTemplate::QrOnly => {
            render_template_qr_only(payload, norm_bank, &brand_hex, bank_logo_b64.as_deref())
        }
        ResolvedTemplate::Compact => render_template_compact(
            payload,
            norm_bank,
            &bank_name,
            &brand_hex,
            &spaced_acc,
            &clean_name,
            &amount_str,
            &clean_memo,
            &vietqr_b64,
            &napas_b64,
            bank_logo_b64.as_deref(),
        ),
        ResolvedTemplate::Compact2 => render_template_compact2(
            payload,
            norm_bank,
            &bank_name,
            &brand_hex,
            &spaced_acc,
            &clean_name,
            &amount_str,
            &clean_memo,
            &vietqr_b64,
            &napas_b64,
            bank_logo_b64.as_deref(),
        ),
        ResolvedTemplate::Print => render_template_print(
            payload,
            norm_bank,
            &bank_name,
            &brand_hex,
            &spaced_acc,
            &clean_name,
            &amount_str,
            &clean_memo,
            &vietqr_b64,
            &napas_b64,
            bank_logo_b64.as_deref(),
        ),
        ResolvedTemplate::Loax => render_template_loax(
            payload,
            norm_bank,
            &bank_name,
            &brand_hex,
            &spaced_acc,
            &clean_name,
            &amount_str,
            &clean_memo,
            &vietqr_b64,
            &napas_b64,
            bank_logo_b64.as_deref(),
        ),
        ResolvedTemplate::VietQrPro => render_template_pro(
            payload,
            norm_bank,
            &bank_name,
            &brand_hex,
            &spaced_acc,
            &clean_name,
            &amount_str,
            &clean_memo,
            &vietqr_b64,
            &napas_b64,
            bank_logo_b64.as_deref(),
        ),
        ResolvedTemplate::PayOs => render_template_payos(
            payload,
            norm_bank,
            &bank_name,
            &brand_hex,
            &spaced_acc,
            &clean_name,
            &amount_str,
            &clean_memo,
            &vietqr_b64,
            &napas_b64,
            bank_logo_b64.as_deref(),
        ),
    }
}

// ---------------------------------------------------------------------------
// Template: qr_only
// ---------------------------------------------------------------------------
fn render_template_qr_only(
    payload: &str,
    bank_code: &str,
    brand_hex: &str,
    bank_logo: Option<&str>,
) -> String {
    let size = 480.0;
    let padding = 24.0;
    let qr_size = size - (padding * 2.0);

    let (qr_path, (cx, cy, csize)) = build_qr_path(payload, padding, padding, qr_size, true);

    let mut svg = format!(
        r##"<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 {size} {size}" width="{size}" height="{size}">
  <rect width="100%" height="100%" fill="#FFFFFF" rx="16" />
  <path fill="#000000" d="{qr_path}" />
"##
    );

    // Center Logo Cushion
    if csize > 0.0 {
        let pad = 4.0;
        let bx = cx - pad;
        let by = cy - pad;
        let bsize = csize + (pad * 2.0);

        svg.push_str(&format!(
            r##"  <rect x="{bx:.2}" y="{by:.2}" width="{bsize:.2}" height="{bsize:.2}" rx="8" fill="#FFFFFF" stroke="{brand_hex}" stroke-width="2" />
"##
        ));

        if let Some(logo_url) = bank_logo {
            svg.push_str(&format!(
                r##"  <image href="{logo_url}" x="{cx:.2}" y="{cy:.2}" width="{csize:.2}" height="{csize:.2}" preserveAspectRatio="xMidYMid meet" />
"##
            ));
        } else {
            let label = detect_qr_center_label(bank_code);
            let font_size = (csize * 0.38).round();
            let text_y = cy + (csize * 0.62);
            let text_x = cx + (csize * 0.5);
            svg.push_str(&format!(
                r##"  <text x="{text_x:.2}" y="{text_y:.2}" font-family="Arial, Helvetica, sans-serif" font-size="{font_size}" font-weight="bold" fill="{brand_hex}" text-anchor="middle">{label}</text>
"##
            ));
        }
    }

    svg.push_str("</svg>");
    svg
}

// ---------------------------------------------------------------------------
// Template: compact
// ---------------------------------------------------------------------------
fn render_template_compact(
    payload: &str,
    bank_code: &str,
    bank_name: &str,
    brand_hex: &str,
    account: &str,
    name: &str,
    amount: &str,
    memo: &str,
    vietqr_logo: &str,
    napas_logo: &str,
    bank_logo: Option<&str>,
) -> String {
    let width = 460.0;
    let height = 620.0;
    let qr_size = 280.0;
    let qr_x = (width - qr_size) / 2.0;
    let qr_y = 90.0;

    let (qr_path, (cx, cy, csize)) = build_qr_path(payload, qr_x, qr_y, qr_size, true);

    let mut svg = format!(
        r##"<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 {width} {height}" width="{width}" height="{height}">
  <defs>
    <filter id="shadow" x="-5%" y="-5%" width="110%" height="110%">
      <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#000000" flood-opacity="0.08" />
    </filter>
  </defs>
  <rect width="100%" height="100%" fill="#F8FAFC" />
  <rect x="15" y="15" width="{}" height="{}" rx="18" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5" filter="url(#shadow)" />

  <!-- Header -->
  <image href="{vietqr_logo}" x="35" y="32" height="38" preserveAspectRatio="xMidYMid meet" />
  <image href="{napas_logo}" x="145" y="34" height="34" preserveAspectRatio="xMidYMid meet" />
"##,
        width - 30.0,
        height - 30.0
    );

    if let Some(logo) = bank_logo {
        svg.push_str(&format!(
            r##"  <image href="{logo}" x="{}" y="30" height="42" preserveAspectRatio="xMidYMid meet" />
"##,
            width - 130.0
        ));
    } else {
        svg.push_str(&format!(
            r##"  <text x="{}" y="56" font-family="Arial, sans-serif" font-size="18" font-weight="bold" fill="{brand_hex}" text-anchor="end">{}</text>
"##,
            width - 35.0,
            escape_xml(bank_name)
        ));
    }

    svg.push_str(&format!(
        r##"  <line x1="35" y1="78" x2="{}" y2="78" stroke="#EDF2F7" stroke-width="1.5" />

  <!-- QR Frame -->
  <rect x="{}" y="{}" width="{}" height="{}" rx="14" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1" />
  <path fill="#000000" d="{qr_path}" />
"##,
        width - 35.0,
        qr_x - 10.0,
        qr_y - 10.0,
        qr_size + 20.0,
        qr_size + 20.0
    ));

    // Center Logo
    if csize > 0.0 {
        let pad = 3.0;
        let bx = cx - pad;
        let by = cy - pad;
        let bsize = csize + (pad * 2.0);

        svg.push_str(&format!(
            r##"  <rect x="{bx:.2}" y="{by:.2}" width="{bsize:.2}" height="{bsize:.2}" rx="6" fill="#FFFFFF" stroke="{brand_hex}" stroke-width="1.5" />
"##
        ));
        if let Some(logo_url) = bank_logo {
            svg.push_str(&format!(
                r##"  <image href="{logo_url}" x="{cx:.2}" y="{cy:.2}" width="{csize:.2}" height="{csize:.2}" preserveAspectRatio="xMidYMid meet" />
"##
            ));
        } else {
            let label = detect_qr_center_label(bank_code);
            let font_size = (csize * 0.36).round();
            svg.push_str(&format!(
                r##"  <text x="{:.2}" y="{:.2}" font-family="Arial, sans-serif" font-size="{font_size}" font-weight="bold" fill="{brand_hex}" text-anchor="middle">{label}</text>
"##,
                cx + (csize * 0.5),
                cy + (csize * 0.62)
            ));
        }
    }

    // Info Section
    let mut info_y = qr_y + qr_size + 42.0;

    svg.push_str(&format!(
        r##"  <!-- Info -->
  <text x="230" y="{info_y}" font-family="Arial, sans-serif" font-size="22" font-weight="bold" fill="#0F172A" text-anchor="middle">{account}</text>
"##
    ));
    info_y += 24.0;

    if !name.is_empty() {
        svg.push_str(&format!(
            r##"  <text x="230" y="{info_y}" font-family="Arial, sans-serif" font-size="15" font-weight="600" fill="#475569" text-anchor="middle">{}</text>
"##,
            escape_xml(name)
        ));
        info_y += 26.0;
    }

    if !amount.is_empty() {
        svg.push_str(&format!(
            r##"  <rect x="130" y="{}" width="200" height="34" rx="17" fill="#EFF6FF" />
  <text x="230" y="{}" font-family="Arial, sans-serif" font-size="17" font-weight="bold" fill="#1D4ED8" text-anchor="middle">{amount}</text>
"##,
            info_y - 20.0,
            info_y + 4.0
        ));
        info_y += 30.0;
    }

    if !memo.is_empty() {
        svg.push_str(&format!(
            r##"  <text x="230" y="{info_y}" font-family="Arial, sans-serif" font-size="13" fill="#64748B" text-anchor="middle">Nội dung: {}</text>
"##,
            escape_xml(memo)
        ));
    }

    svg.push_str("</svg>");
    svg
}

// ---------------------------------------------------------------------------
// Template: compact2 (Modern Rich Banner Card)
// ---------------------------------------------------------------------------
fn render_template_compact2(
    payload: &str,
    bank_code: &str,
    bank_name: &str,
    brand_hex: &str,
    account: &str,
    name: &str,
    amount: &str,
    memo: &str,
    vietqr_logo: &str,
    napas_logo: &str,
    bank_logo: Option<&str>,
) -> String {
    let width = 480.0;
    let height = 710.0;
    let qr_size = 280.0;
    let qr_x = (width - qr_size) / 2.0;
    let qr_y = 120.0;

    let (qr_path, (cx, cy, csize)) = build_qr_path(payload, qr_x, qr_y, qr_size, true);

    let mut svg = format!(
        r##"<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 {width} {height}" width="{width}" height="{height}">
  <defs>
    <linearGradient id="headerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="{brand_hex}" />
      <stop offset="100%" stop-color="#0F172A" />
    </linearGradient>
    <filter id="cardShadow" x="-5%" y="-5%" width="110%" height="110%">
      <feDropShadow dx="0" dy="6" stdDeviation="10" flood-color="#000000" flood-opacity="0.12" />
    </filter>
  </defs>

  <!-- Background -->
  <rect width="100%" height="100%" fill="#F1F5F9" />

  <!-- Card Container -->
  <rect x="15" y="15" width="{}" height="{}" rx="20" fill="#FFFFFF" filter="url(#cardShadow)" />

  <!-- Top Gradient Header Bar -->
  <path d="M 15 35 Q 15 15 35 15 L {} 15 Q {} 15 {} 35 L {} 105 L 15 105 Z" fill="url(#headerGrad)" />

  <!-- Logos on Header -->
  <image href="{vietqr_logo}" x="35" y="32" height="42" preserveAspectRatio="xMidYMid meet" />
  <image href="{napas_logo}" x="150" y="34" height="38" preserveAspectRatio="xMidYMid meet" />
"##,
        width - 30.0,
        height - 30.0,
        width - 35.0,
        width - 15.0,
        width - 15.0,
        width - 15.0
    );

    if let Some(logo) = bank_logo {
        svg.push_str(&format!(
            r##"  <image href="{logo}" x="{}" y="28" height="48" preserveAspectRatio="xMidYMid meet" />
"##,
            width - 135.0
        ));
    } else {
        svg.push_str(&format!(
            r##"  <text x="{}" y="60" font-family="Arial, sans-serif" font-size="18" font-weight="bold" fill="#FFFFFF" text-anchor="end">{}</text>
"##,
            width - 35.0,
            escape_xml(bank_name)
        ));
    }

    // QR Code Container
    svg.push_str(&format!(
        r##"  <!-- QR Box -->
  <rect x="{}" y="{}" width="{}" height="{}" rx="16" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5" />
  <path fill="#000000" d="{qr_path}" />
"##,
        qr_x - 12.0,
        qr_y - 12.0,
        qr_size + 24.0,
        qr_size + 24.0
    ));

    // Center Logo
    if csize > 0.0 {
        let pad = 4.0;
        let bx = cx - pad;
        let by = cy - pad;
        let bsize = csize + (pad * 2.0);

        svg.push_str(&format!(
            r##"  <rect x="{bx:.2}" y="{by:.2}" width="{bsize:.2}" height="{bsize:.2}" rx="8" fill="#FFFFFF" stroke="{brand_hex}" stroke-width="2" />
"##
        ));
        if let Some(logo_url) = bank_logo {
            svg.push_str(&format!(
                r##"  <image href="{logo_url}" x="{cx:.2}" y="{cy:.2}" width="{csize:.2}" height="{csize:.2}" preserveAspectRatio="xMidYMid meet" />
"##
            ));
        } else {
            let label = detect_qr_center_label(bank_code);
            let font_size = (csize * 0.38).round();
            svg.push_str(&format!(
                r##"  <text x="{:.2}" y="{:.2}" font-family="Arial, sans-serif" font-size="{font_size}" font-weight="bold" fill="{brand_hex}" text-anchor="middle">{label}</text>
"##,
                cx + (csize * 0.5),
                cy + (csize * 0.62)
            ));
        }
    }

    // Details Box
    let mut curr_y = qr_y + qr_size + 42.0;

    svg.push_str(&format!(
        r##"  <text x="240" y="{curr_y}" font-family="Arial, sans-serif" font-size="12" font-weight="600" fill="#64748B" text-anchor="middle" letter-spacing="1">SỐ TÀI KHOẢN</text>
"##
    ));
    curr_y += 24.0;

    svg.push_str(&format!(
        r##"  <text x="240" y="{curr_y}" font-family="Arial, sans-serif" font-size="24" font-weight="bold" fill="{brand_hex}" text-anchor="middle">{account}</text>
"##
    ));
    curr_y += 26.0;

    if !name.is_empty() {
        svg.push_str(&format!(
            r##"  <text x="240" y="{curr_y}" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#1E293B" text-anchor="middle">{}</text>
"##,
            escape_xml(name)
        ));
        curr_y += 28.0;
    }

    if !amount.is_empty() {
        svg.push_str(&format!(
            r##"  <rect x="130" y="{}" width="220" height="38" rx="19" fill="#EFF6FF" stroke="#BFDBFE" stroke-width="1" />
  <text x="240" y="{}" font-family="Arial, sans-serif" font-size="18" font-weight="bold" fill="#1D4ED8" text-anchor="middle">{amount}</text>
"##,
            curr_y - 24.0,
            curr_y + 2.0
        ));
        curr_y += 32.0;
    }

    if !memo.is_empty() {
        svg.push_str(&format!(
            r##"  <text x="240" y="{curr_y}" font-family="Arial, sans-serif" font-size="13" fill="#64748B" text-anchor="middle">Lời nhắn: {}</text>
"##,
            escape_xml(memo)
        ));
    }

    // Footer note
    svg.push_str(&format!(
        r##"  <line x1="45" y1="{}" x2="{}" y2="{}" stroke="#F1F5F9" stroke-width="1.5" />
  <text x="240" y="{}" font-family="Arial, sans-serif" font-size="11" fill="#94A3B8" text-anchor="middle">Quét mã bằng ứng dụng Ngân hàng hoặc Ví điện tử (NAPAS 247)</text>
</svg>"##,
        height - 50.0,
        width - 45.0,
        height - 50.0,
        height - 30.0
    ));

    svg
}

// ---------------------------------------------------------------------------
// Template: print (A4/A5 Standee / Table Display)
// ---------------------------------------------------------------------------
fn render_template_print(
    payload: &str,
    bank_code: &str,
    bank_name: &str,
    brand_hex: &str,
    account: &str,
    name: &str,
    amount: &str,
    memo: &str,
    vietqr_logo: &str,
    napas_logo: &str,
    bank_logo: Option<&str>,
) -> String {
    let width = 600.0;
    let height = 840.0;
    let qr_size = 360.0;
    let qr_x = (width - qr_size) / 2.0;
    let qr_y = 150.0;

    let (qr_path, (cx, cy, csize)) = build_qr_path(payload, qr_x, qr_y, qr_size, true);

    let mut svg = format!(
        r##"<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 {width} {height}" width="{width}" height="{height}">
  <!-- Print border -->
  <rect width="100%" height="100%" fill="#FFFFFF" />
  <rect x="20" y="20" width="{}" height="{}" rx="8" fill="#FFFFFF" stroke="#000000" stroke-width="2.5" />

  <!-- Header Banner -->
  <text x="300" y="65" font-family="Arial, sans-serif" font-size="28" font-weight="900" fill="#000000" text-anchor="middle" letter-spacing="1">QUÉT MÃ ĐỂ THANH TOÁN</text>
  <text x="300" y="92" font-family="Arial, sans-serif" font-size="14" fill="#555555" text-anchor="middle">Hỗ trợ tất cả ứng dụng Ngân hàng &amp; Ví điện tử NAPAS 247</text>

  <!-- Logos -->
  <image href="{vietqr_logo}" x="50" y="105" height="34" preserveAspectRatio="xMidYMid meet" />
  <image href="{napas_logo}" x="160" y="107" height="30" preserveAspectRatio="xMidYMid meet" />
"##,
        width - 40.0,
        height - 40.0
    );

    if let Some(logo) = bank_logo {
        svg.push_str(&format!(
            r##"  <image href="{logo}" x="{}" y="102" height="38" preserveAspectRatio="xMidYMid meet" />
"##,
            width - 150.0
        ));
    } else {
        svg.push_str(&format!(
            r##"  <text x="{}" y="128" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#000000" text-anchor="end">{}</text>
"##,
            width - 50.0,
            escape_xml(bank_name)
        ));
    }

    svg.push_str(&format!(
        r##"  <!-- QR Box -->
  <rect x="{}" y="{}" width="{}" height="{}" fill="#FFFFFF" stroke="#000000" stroke-width="2" />
  <path fill="#000000" d="{qr_path}" />
"##,
        qr_x - 10.0,
        qr_y - 10.0,
        qr_size + 20.0,
        qr_size + 20.0
    ));

    // Center Logo
    if csize > 0.0 {
        let pad = 4.0;
        let bx = cx - pad;
        let by = cy - pad;
        let bsize = csize + (pad * 2.0);

        svg.push_str(&format!(
            r##"  <rect x="{bx:.2}" y="{by:.2}" width="{bsize:.2}" height="{bsize:.2}" rx="6" fill="#FFFFFF" stroke="#000000" stroke-width="2" />
"##
        ));
        if let Some(logo_url) = bank_logo {
            svg.push_str(&format!(
                r##"  <image href="{logo_url}" x="{cx:.2}" y="{cy:.2}" width="{csize:.2}" height="{csize:.2}" preserveAspectRatio="xMidYMid meet" />
"##
            ));
        } else {
            let label = detect_qr_center_label(bank_code);
            let font_size = (csize * 0.38).round();
            svg.push_str(&format!(
                r##"  <text x="{:.2}" y="{:.2}" font-family="Arial, sans-serif" font-size="{font_size}" font-weight="bold" fill="#000000" text-anchor="middle">{label}</text>
"##,
                cx + (csize * 0.5),
                cy + (csize * 0.62)
            ));
        }
    }

    // Info Table
    let table_y = qr_y + qr_size + 40.0;
    svg.push_str(&format!(
        r##"  <!-- Info Table -->
  <rect x="50" y="{table_y}" width="500" height="210" rx="8" fill="#FAFAFA" stroke="#D4D4D8" stroke-width="1.5" />

  <text x="80" y="{}" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#52525B">Chủ tài khoản:</text>
  <text x="240" y="{}" font-family="Arial, sans-serif" font-size="18" font-weight="bold" fill="#000000">{}</text>

  <text x="80" y="{}" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#52525B">Số tài khoản:</text>
  <text x="240" y="{}" font-family="Arial, sans-serif" font-size="22" font-weight="bold" fill="{brand_hex}">{account}</text>

  <text x="80" y="{}" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#52525B">Ngân hàng:</text>
  <text x="240" y="{}" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#000000">{} ({})</text>
"##,
        table_y + 45.0,
        table_y + 45.0,
        escape_xml(name),
        table_y + 90.0,
        table_y + 90.0,
        table_y + 135.0,
        table_y + 135.0,
        escape_xml(bank_name),
        bank_code
    ));

    if !amount.is_empty() {
        svg.push_str(&format!(
            r##"  <text x="80" y="{}" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#52525B">Số tiền:</text>
  <text x="240" y="{}" font-family="Arial, sans-serif" font-size="20" font-weight="bold" fill="#DC2626">{amount}</text>
"##,
            table_y + 180.0,
            table_y + 180.0
        ));
    } else if !memo.is_empty() {
        svg.push_str(&format!(
            r##"  <text x="80" y="{}" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#52525B">Nội dung:</text>
  <text x="240" y="{}" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#000000">{}</text>
"##,
            table_y + 180.0,
            table_y + 180.0,
            escape_xml(memo)
        ));
    }

    svg.push_str("</svg>");
    svg
}

// ---------------------------------------------------------------------------
// Template: loax (Smart Speaker / Cyber Soundbox)
// ---------------------------------------------------------------------------
fn render_template_loax(
    payload: &str,
    _bank_code: &str,
    _bank_name: &str,
    brand_hex: &str,
    account: &str,
    name: &str,
    amount: &str,
    _memo: &str,
    vietqr_logo: &str,
    _napas_logo: &str,
    bank_logo: Option<&str>,
) -> String {
    let width = 460.0;
    let height = 680.0;
    let qr_size = 270.0;
    let qr_x = (width - qr_size) / 2.0;
    let qr_y = 110.0;

    let (qr_path, (cx, cy, csize)) = build_qr_path(payload, qr_x, qr_y, qr_size, true);

    let mut svg = format!(
        r##"<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 {width} {height}" width="{width}" height="{height}">
  <rect width="100%" height="100%" fill="#0B132B" rx="24" />
  
  <!-- Sound wave icon & Title -->
  <circle cx="45" cy="50" r="16" fill="#1C2541" />
  <path d="M 39 50 L 39 50 M 43 45 L 43 55 M 47 42 L 47 58 M 51 46 L 51 54" stroke="#00F0FF" stroke-width="2.5" stroke-linecap="round" />
  <text x="75" y="48" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#FFFFFF">LOAX SOUNDBOX</text>
  <text x="75" y="65" font-family="Arial, sans-serif" font-size="11" fill="#00F0FF">Báo tiền thông minh 24/7</text>

  <image href="{vietqr_logo}" x="{}" y="36" height="34" preserveAspectRatio="xMidYMid meet" />
"##,
        width - 120.0
    );

    // QR Box
    svg.push_str(&format!(
        r##"  <rect x="{}" y="{}" width="{}" height="{}" rx="18" fill="#FFFFFF" stroke="#00F0FF" stroke-width="2" />
  <path fill="#000000" d="{qr_path}" />
"##,
        qr_x - 12.0,
        qr_y - 12.0,
        qr_size + 24.0,
        qr_size + 24.0
    ));

    // Center Logo
    if csize > 0.0 {
        let pad = 3.0;
        svg.push_str(&format!(
            r##"  <rect x="{:.2}" y="{:.2}" width="{:.2}" height="{:.2}" rx="6" fill="#FFFFFF" stroke="{brand_hex}" stroke-width="2" />
"##,
            cx - pad,
            cy - pad,
            csize + (pad * 2.0),
            csize + (pad * 2.0)
        ));
        if let Some(logo_url) = bank_logo {
            svg.push_str(&format!(
                r##"  <image href="{logo_url}" x="{cx:.2}" y="{cy:.2}" width="{csize:.2}" height="{csize:.2}" preserveAspectRatio="xMidYMid meet" />
"##
            ));
        }
    }

    let mut ty = qr_y + qr_size + 42.0;
    svg.push_str(&format!(
        r##"  <text x="230" y="{ty}" font-family="Arial, sans-serif" font-size="24" font-weight="bold" fill="#00F0FF" text-anchor="middle">{account}</text>
"##
    ));
    ty += 26.0;

    if !name.is_empty() {
        svg.push_str(&format!(
            r##"  <text x="230" y="{ty}" font-family="Arial, sans-serif" font-size="15" font-weight="600" fill="#FFFFFF" text-anchor="middle">{}</text>
"##,
            escape_xml(name)
        ));
        ty += 28.0;
    }

    if !amount.is_empty() {
        svg.push_str(&format!(
            r##"  <rect x="120" y="{}" width="220" height="38" rx="19" fill="#1C2541" stroke="#00F0FF" stroke-width="1.5" />
  <text x="230" y="{}" font-family="Arial, sans-serif" font-size="18" font-weight="bold" fill="#00F0FF" text-anchor="middle">{amount}</text>
"##,
            ty - 24.0,
            ty + 2.0
        ));
    }

    svg.push_str("</svg>");
    svg
}

// ---------------------------------------------------------------------------
// Template: vietqr_pro (Enterprise Navy & Gold)
// ---------------------------------------------------------------------------
fn render_template_pro(
    payload: &str,
    _bank_code: &str,
    _bank_name: &str,
    _brand_hex: &str,
    account: &str,
    name: &str,
    amount: &str,
    _memo: &str,
    vietqr_logo: &str,
    napas_logo: &str,
    bank_logo: Option<&str>,
) -> String {
    let width = 500.0;
    let height = 740.0;
    let qr_size = 290.0;
    let qr_x = (width - qr_size) / 2.0;
    let qr_y = 125.0;

    let (qr_path, (cx, cy, csize)) = build_qr_path(payload, qr_x, qr_y, qr_size, true);

    let mut svg = format!(
        r##"<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 {width} {height}" width="{width}" height="{height}">
  <defs>
    <linearGradient id="proGold" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#F59E0B" />
      <stop offset="50%" stop-color="#D97706" />
      <stop offset="100%" stop-color="#B45309" />
    </linearGradient>
  </defs>

  <rect width="100%" height="100%" fill="#0A192F" rx="20" />
  <rect x="10" y="10" width="{}" height="{}" rx="16" fill="none" stroke="url(#proGold)" stroke-width="1.5" opacity="0.6" />

  <!-- Pro Banner -->
  <image href="{vietqr_logo}" x="35" y="35" height="42" preserveAspectRatio="xMidYMid meet" />
  <image href="{napas_logo}" x="150" y="37" height="38" preserveAspectRatio="xMidYMid meet" />

  <rect x="{}" y="36" width="105" height="28" rx="14" fill="url(#proGold)" />
  <text x="{}" y="55" font-family="Arial, sans-serif" font-size="12" font-weight="bold" fill="#0A192F" text-anchor="middle">VERIFIED PRO</text>

  <!-- QR Frame with gold border -->
  <rect x="{}" y="{}" width="{}" height="{}" rx="14" fill="#FFFFFF" stroke="url(#proGold)" stroke-width="2" />
  <path fill="#000000" d="{qr_path}" />
"##,
        width - 20.0,
        height - 20.0,
        width - 140.0,
        width - 87.0,
        qr_x - 12.0,
        qr_y - 12.0,
        qr_size + 24.0,
        qr_size + 24.0
    );

    if csize > 0.0 {
        let pad = 4.0;
        svg.push_str(&format!(
            r##"  <rect x="{:.2}" y="{:.2}" width="{:.2}" height="{:.2}" rx="6" fill="#FFFFFF" stroke="#D97706" stroke-width="2" />
"##,
            cx - pad,
            cy - pad,
            csize + (pad * 2.0),
            csize + (pad * 2.0)
        ));
        if let Some(logo_url) = bank_logo {
            svg.push_str(&format!(
                r##"  <image href="{logo_url}" x="{cx:.2}" y="{cy:.2}" width="{csize:.2}" height="{csize:.2}" preserveAspectRatio="xMidYMid meet" />
"##
            ));
        }
    }

    let mut py = qr_y + qr_size + 45.0;
    svg.push_str(&format!(
        r##"  <text x="250" y="{py}" font-family="Arial, sans-serif" font-size="24" font-weight="bold" fill="#F59E0B" text-anchor="middle">{account}</text>
"##
    ));
    py += 26.0;

    if !name.is_empty() {
        svg.push_str(&format!(
            r##"  <text x="250" y="{py}" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#FFFFFF" text-anchor="middle">{}</text>
"##,
            escape_xml(name)
        ));
        py += 28.0;
    }

    if !amount.is_empty() {
        svg.push_str(&format!(
            r##"  <rect x="140" y="{}" width="220" height="38" rx="19" fill="#1E293B" stroke="#F59E0B" stroke-width="1.5" />
  <text x="250" y="{}" font-family="Arial, sans-serif" font-size="18" font-weight="bold" fill="#F59E0B" text-anchor="middle">{amount}</text>
"##,
            py - 24.0,
            py + 2.0
        ));
    }

    svg.push_str("</svg>");
    svg
}

// ---------------------------------------------------------------------------
// Template: payos (Clean Modern Checkout Aesthetic)
// ---------------------------------------------------------------------------
fn render_template_payos(
    payload: &str,
    bank_code: &str,
    _bank_name: &str,
    _brand_hex: &str,
    account: &str,
    name: &str,
    amount: &str,
    memo: &str,
    vietqr_logo: &str,
    _napas_logo: &str,
    bank_logo: Option<&str>,
) -> String {
    let width = 480.0;
    let height = 690.0;
    let qr_size = 280.0;
    let qr_x = (width - qr_size) / 2.0;
    let qr_y = 120.0;

    let (qr_path, (cx, cy, csize)) = build_qr_path(payload, qr_x, qr_y, qr_size, true);

    let mut svg = format!(
        r##"<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 {width} {height}" width="{width}" height="{height}">
  <defs>
    <linearGradient id="payosGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#4F46E5" />
      <stop offset="100%" stop-color="#7C3AED" />
    </linearGradient>
  </defs>

  <rect width="100%" height="100%" fill="#F8FAFC" rx="20" />
  <rect x="15" y="15" width="{}" height="{}" rx="18" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5" />

  <!-- PayOS Header -->
  <path d="M 15 33 Q 15 15 33 15 L {} 15 Q {} 15 {} 33 L {} 95 L 15 95 Z" fill="url(#payosGrad)" />
  <text x="35" y="55" font-family="Arial, sans-serif" font-size="20" font-weight="900" fill="#FFFFFF">payOS</text>
  <text x="35" y="75" font-family="Arial, sans-serif" font-size="12" fill="#E0E7FF">Cổng thanh toán tự động</text>

  <image href="{vietqr_logo}" x="{}" y="32" height="38" preserveAspectRatio="xMidYMid meet" />
"##,
        width - 30.0,
        height - 30.0,
        width - 33.0,
        width - 15.0,
        width - 15.0,
        width - 15.0,
        width - 130.0
    );

    // QR Box
    svg.push_str(&format!(
        r##"  <rect x="{}" y="{}" width="{}" height="{}" rx="14" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1" />
  <path fill="#000000" d="{qr_path}" />
"##,
        qr_x - 10.0,
        qr_y - 10.0,
        qr_size + 20.0,
        qr_size + 20.0
    ));

    if csize > 0.0 {
        let pad = 3.0;
        svg.push_str(&format!(
            r##"  <rect x="{:.2}" y="{:.2}" width="{:.2}" height="{:.2}" rx="6" fill="#FFFFFF" stroke="#4F46E5" stroke-width="1.5" />
"##,
            cx - pad,
            cy - pad,
            csize + (pad * 2.0),
            csize + (pad * 2.0)
        ));
        if let Some(logo_url) = bank_logo {
            svg.push_str(&format!(
                r##"  <image href="{logo_url}" x="{cx:.2}" y="{cy:.2}" width="{csize:.2}" height="{csize:.2}" preserveAspectRatio="xMidYMid meet" />
"##
            ));
        }
    }

    let mut py = qr_y + qr_size + 38.0;
    if !amount.is_empty() {
        svg.push_str(&format!(
            r##"  <text x="240" y="{py}" font-family="Arial, sans-serif" font-size="26" font-weight="900" fill="#4F46E5" text-anchor="middle">{amount}</text>
"##
        ));
        py += 26.0;
    }

    svg.push_str(&format!(
        r##"  <text x="240" y="{py}" font-family="Arial, sans-serif" font-size="18" font-weight="bold" fill="#0F172A" text-anchor="middle">{account} ({bank_code})</text>
"##
    ));
    py += 22.0;

    if !name.is_empty() {
        svg.push_str(&format!(
            r##"  <text x="240" y="{py}" font-family="Arial, sans-serif" font-size="14" font-weight="600" fill="#64748B" text-anchor="middle">{}</text>
"##,
            escape_xml(name)
        ));
        py += 22.0;
    }

    if !memo.is_empty() {
        svg.push_str(&format!(
            r##"  <rect x="90" y="{}" width="300" height="32" rx="16" fill="#F1F5F9" />
  <text x="240" y="{}" font-family="Arial, sans-serif" font-size="12" font-weight="bold" fill="#334155" text-anchor="middle">Mã đơn: {}</text>
"##,
            py - 20.0,
            py + 2.0,
            escape_xml(memo)
        ));
    }

    svg.push_str("</svg>");
    svg
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_template_resolution_fallbacks() {
        // None falls back to default
        assert_eq!(
            ResolvedTemplate::resolve(None, ResolvedTemplate::Compact2),
            ResolvedTemplate::Compact2
        );
        assert_eq!(
            ResolvedTemplate::resolve(None, ResolvedTemplate::Compact),
            ResolvedTemplate::Compact
        );

        // Exact matches
        assert_eq!(
            ResolvedTemplate::resolve(Some("compact2"), ResolvedTemplate::Compact),
            ResolvedTemplate::Compact2
        );
        assert_eq!(
            ResolvedTemplate::resolve(Some("compact"), ResolvedTemplate::Compact2),
            ResolvedTemplate::Compact
        );
        assert_eq!(
            ResolvedTemplate::resolve(Some("qr_only"), ResolvedTemplate::Compact),
            ResolvedTemplate::QrOnly
        );
        assert_eq!(
            ResolvedTemplate::resolve(Some("print"), ResolvedTemplate::Compact),
            ResolvedTemplate::Print
        );
        assert_eq!(
            ResolvedTemplate::resolve(Some("loax"), ResolvedTemplate::Compact),
            ResolvedTemplate::Loax
        );
        assert_eq!(
            ResolvedTemplate::resolve(Some("vietqr_pro"), ResolvedTemplate::Compact),
            ResolvedTemplate::VietQrPro
        );
        assert_eq!(
            ResolvedTemplate::resolve(Some("payos"), ResolvedTemplate::Compact),
            ResolvedTemplate::PayOs
        );

        // Custom user theme slug -> compact2
        assert_eq!(
            ResolvedTemplate::resolve(Some("custom-brand"), ResolvedTemplate::Compact),
            ResolvedTemplate::Compact2
        );
        assert_eq!(
            ResolvedTemplate::resolve(Some("theme-dark"), ResolvedTemplate::Compact),
            ResolvedTemplate::Compact2
        );

        // Casing mismatch or unknown slug -> compact
        assert_eq!(
            ResolvedTemplate::resolve(Some("Compact2"), ResolvedTemplate::Compact2),
            ResolvedTemplate::Compact
        );
        assert_eq!(
            ResolvedTemplate::resolve(Some("PRINT"), ResolvedTemplate::Compact2),
            ResolvedTemplate::Compact
        );
        assert_eq!(
            ResolvedTemplate::resolve(Some("non_existent_slug"), ResolvedTemplate::Compact2),
            ResolvedTemplate::Compact
        );
    }

    #[test]
    fn test_all_templates_render_valid_svg() {
        let payload = "00020101021238570010A0000007270127000697042201091234567890208QRIBFTTA530370454061000005802VN5913NGUYEN VAN A62150811TESTING1236304C4F2";
        let templates = [
            ResolvedTemplate::QrOnly,
            ResolvedTemplate::Compact,
            ResolvedTemplate::Compact2,
            ResolvedTemplate::Print,
            ResolvedTemplate::Loax,
            ResolvedTemplate::VietQrPro,
            ResolvedTemplate::PayOs,
        ];

        for tpl in templates {
            let svg = render_vietqr_svg(
                tpl,
                "MB",
                "123456789",
                100000,
                Some("TESTING123"),
                Some("NGUYEN VAN A"),
                payload,
            );

            assert!(
                svg.starts_with("<?xml version=\"1.0\" encoding=\"UTF-8\"?>"),
                "SVG should start with XML declaration"
            );
            assert!(svg.ends_with("</svg>"), "SVG should end with </svg>");
            assert!(svg.contains("<svg xmlns="), "SVG must declare xmlns");
            assert!(
                svg.contains("123 456 789") || svg.contains("123456789") || tpl == ResolvedTemplate::QrOnly,
                "SVG template {:?} should contain account number",
                tpl
            );
        }
    }
}
