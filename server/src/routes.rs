use axum::extract::{Path, Query, State};
use axum::http::{header, HeaderMap, StatusCode};
use axum::response::{Html, IntoResponse, Response};
use axum::routing::get;
use axum::{Json, Router};
use serde::{Deserialize, Serialize};
use std::sync::Arc;
use tower_http::services::ServeDir;

use crate::banks::{find_bank, get_all_banks};
use crate::canvas::{
    render_vietqr_with_options, CenterLogo, QrFooterOptions, QrRenderOptions, QrTemplate,
};
use crate::config::AppConfig;
use crate::deeplink::{
    bank_app_launch_url_for_app, get_all_deeplinks, parse_ba_param,
};
use crate::emvco::{
    build_vietqr_payload, decode_vietqr_payload, normalize_bank_code_for_qr, sanitize_vietqr_account,
};
use crate::pay_hub::render_interactive_bank_pay_hub_html;
use crate::ui::STUDIO_HTML;

#[derive(Clone)]
pub struct AppState {
    pub config: AppConfig,
}

#[derive(Debug, Deserialize)]
pub struct QrQueryParams {
    pub bank: Option<String>,
    pub acc: Option<String>,
    pub account: Option<String>,
    pub amount: Option<i64>,
    pub memo: Option<String>,
    pub des: Option<String>,
    pub add_info: Option<String>,
    #[serde(rename = "addInfo")]
    pub add_info_camel: Option<String>,
    pub name: Option<String>,
    #[serde(rename = "accountName")]
    pub account_name_camel: Option<String>,
    pub template: Option<String>,
    pub showinfo: Option<bool>,
    pub fullacc: Option<bool>,
    pub download: Option<bool>,
    pub footer1: Option<String>,
    pub footer2: Option<String>,
    pub scale: Option<usize>,
    pub square: Option<bool>,
}

#[derive(Debug, Deserialize)]
pub struct GenerateApiRequest {
    pub bank: String,
    pub account: String,
    pub amount: Option<i64>,
    pub memo: Option<String>,
    #[serde(rename = "accountName")]
    pub account_name: Option<String>,
    pub template: Option<String>,
    pub scale: Option<usize>,
}

#[derive(Debug, Serialize)]
pub struct GenerateApiResponse {
    pub success: bool,
    pub payload: String,
    pub qr_image_url: String,
    pub quicklink_url: String,
    pub deeplink_url: Option<String>,
}

#[derive(Debug, Deserialize)]
pub struct DecodeApiRequest {
    pub payload: String,
}

#[derive(Debug, Deserialize)]
pub struct PayQueryParams {
    pub app: Option<String>,
    pub ba: Option<String>,
    pub bank: Option<String>,
    pub acc: Option<String>,
    pub account: Option<String>,
    pub am: Option<i64>,
    pub amount: Option<i64>,
    pub tn: Option<String>,
    pub memo: Option<String>,
    pub bn: Option<String>,
    pub name: Option<String>,
}

pub fn app_router(state: Arc<AppState>) -> Router {
    Router::new()
        .route("/", get(studio_handler))
        .route("/studio", get(studio_handler))
        .route("/health", get(health_handler))
        .route("/metrics", get(metrics_handler))
        .route("/vietqr-discovery.json", get(discovery_handler))
        // Link-based QuickLink generator routes
        .route("/image/:filename", get(quicklink_image_handler))
        .route("/qr/:bank/:account", get(quicklink_qr_handler))
        .route("/api/qr.png", get(qr_png_handler).post(qr_png_handler))
        .route("/qr.png", get(qr_png_handler))
        .route("/img", get(qr_png_handler).post(qr_png_handler))
        // Interactive Mobile Payment Hub & Pay API
        .route("/qr/pay", get(pay_hub_handler))
        .route("/pay", get(pay_hub_handler))
        .route("/api/pay", get(api_pay_handler))
        .route("/api/banks", get(api_banks_handler))
        // REST API v1
        .route("/api/v1/generate", get(api_generate_get_handler).post(api_generate_post_handler))
        .route("/api/v1/decode", get(api_decode_get_handler).post(api_decode_post_handler))
        .route("/api/v1/banks", get(api_banks_handler))
        .route("/api/v1/banks/:id", get(api_bank_detail_handler))
        .route("/api/v1/banks/:id/logo", get(api_bank_logo_handler))
        .route("/api/v1/deeplinks", get(api_deeplinks_handler))
        .route("/api/v1/deeplink/launch", get(api_deeplink_launch_handler))
        // Local Static Assets
        .nest_service("/assets", ServeDir::new("server/assets"))
        .with_state(state)
}

async fn studio_handler() -> Html<&'static str> {
    Html(STUDIO_HTML)
}

async fn health_handler(State(state): State<Arc<AppState>>) -> impl IntoResponse {
    Json(serde_json::json!({
        "status": "healthy",
        "service": "vietqr-gateway",
        "version": "1.0.0",
        "paas_mode": true,
        "domain": state.config.domain,
        "scheme": state.config.scheme,
    }))
}

async fn metrics_handler() -> impl IntoResponse {
    Json(serde_json::json!({
        "service": "vietqr-gateway",
        "uptime_seconds": 3600,
        "supported_banks_count": get_all_banks().len(),
        "supported_deeplinks_count": get_all_deeplinks().len(),
    }))
}

// ---------------------------------------------------------------------------
// Link-Based QuickLink Image Handlers
// ---------------------------------------------------------------------------

async fn quicklink_image_handler(
    Path(filename): Path<String>,
    Query(params): Query<QrQueryParams>,
) -> Response {
    // Parse filename: {bin}-{acc}-{template}.png or {bin}-{acc}.png
    let clean_fn = filename.trim_end_matches(".png");
    let parts: Vec<&str> = clean_fn.split('-').collect();

    if parts.len() < 2 {
        return (StatusCode::BAD_REQUEST, "Invalid link format. Expected: /image/{bin}-{acc}-{template}.png").into_response();
    }

    let bank_bin = parts[0];
    let account = parts[1];
    let template_from_url = if parts.len() >= 3 { Some(parts[2]) } else { None };

    render_qr_image_helper(
        bank_bin,
        account,
        params.amount,
        params.add_info_camel.or(params.add_info).or(params.memo).or(params.des),
        params.account_name_camel.or(params.name),
        template_from_url.or(params.template.as_deref()),
        params.showinfo.unwrap_or(true),
        params.fullacc.unwrap_or(false),
        params.download.unwrap_or(false),
        params.footer1,
        params.footer2,
        params.scale,
    )
}

async fn quicklink_qr_handler(
    Path((bank, account)): Path<(String, String)>,
    Query(params): Query<QrQueryParams>,
) -> Response {
    let clean_acc = account.trim_end_matches(".png");
    render_qr_image_helper(
        &bank,
        clean_acc,
        params.amount,
        params.add_info_camel.or(params.add_info).or(params.memo).or(params.des),
        params.account_name_camel.or(params.name),
        params.template.as_deref(),
        params.showinfo.unwrap_or(true),
        params.fullacc.unwrap_or(false),
        params.download.unwrap_or(false),
        params.footer1,
        params.footer2,
        params.scale,
    )
}

async fn qr_png_handler(
    Query(params): Query<QrQueryParams>,
) -> Response {
    let bank = match params.bank {
        Some(ref b) => b.as_str(),
        None => return (StatusCode::BAD_REQUEST, "Missing required query parameter: bank").into_response(),
    };
    let acc = match params.account.or(params.acc) {
        Some(ref a) => a.clone(),
        None => return (StatusCode::BAD_REQUEST, "Missing required query parameter: acc").into_response(),
    };

    render_qr_image_helper(
        bank,
        &acc,
        params.amount,
        params.add_info_camel.or(params.add_info).or(params.memo).or(params.des),
        params.account_name_camel.or(params.name),
        params.template.as_deref(),
        params.showinfo.unwrap_or(true),
        params.fullacc.unwrap_or(false),
        params.download.unwrap_or(false),
        params.footer1,
        params.footer2,
        params.scale,
    )
}

fn render_qr_image_helper(
    bank: &str,
    account: &str,
    amount: Option<i64>,
    memo: Option<String>,
    name: Option<String>,
    template_str: Option<&str>,
    show_info: bool,
    full_acc: bool,
    download: bool,
    footer1: Option<String>,
    footer2: Option<String>,
    scale_opt: Option<usize>,
) -> Response {
    let amt = amount.unwrap_or(0);
    let payload = match build_vietqr_payload(bank, account, amt, memo.as_deref(), name.as_deref()) {
        Ok(p) => p,
        Err(e) => return (StatusCode::BAD_REQUEST, e.to_string()).into_response(),
    };

    let template = QrTemplate::from_str_opt(template_str);
    let norm_bank = normalize_bank_code_for_qr(bank);
    let clean_acc = sanitize_vietqr_account(account);
    let scale = scale_opt.unwrap_or(8);

    let footer_opts = QrFooterOptions {
        line1: footer1.as_deref(),
        line2: footer2.as_deref(),
        is_square: !show_info,
    };

    let render_opts = QrRenderOptions {
        payload: &payload,
        logo: CenterLogo::AutoBadge(norm_bank),
        template,
        scale,
        show_info,
        full_acc,
        bank_code: norm_bank,
        account: &clean_acc,
        account_name: name.as_deref(),
        amount: amt,
        memo: memo.as_deref(),
        footer: footer_opts,
    };

    match render_vietqr_with_options(render_opts) {
        Ok(png_bytes) => {
            let mut headers = HeaderMap::new();
            headers.insert(header::CONTENT_TYPE, "image/png".parse().unwrap());
            headers.insert(header::CACHE_CONTROL, "public, max-age=86400".parse().unwrap());

            if download {
                let disp = format!("attachment; filename=\"vietqr-{}-{}.png\"", norm_bank, clean_acc);
                if let Ok(v) = disp.parse() {
                    headers.insert(header::CONTENT_DISPOSITION, v);
                }
            }

            (StatusCode::OK, headers, png_bytes).into_response()
        }
        Err(e) => (StatusCode::INTERNAL_SERVER_ERROR, e.to_string()).into_response(),
    }
}

// ---------------------------------------------------------------------------
// Interactive Mobile Payment Hub
// ---------------------------------------------------------------------------

async fn pay_hub_handler(Query(params): Query<PayQueryParams>) -> Response {
    let (account, bank) = if let Some(ref ba) = params.ba {
        match parse_ba_param(ba) {
            Some(pair) => pair,
            None => return (StatusCode::BAD_REQUEST, "Tham số ba không hợp lệ (định dạng đúng: acc@bank)").into_response(),
        }
    } else {
        let b = params.bank.unwrap_or_default();
        let a = params.account.or(params.acc).unwrap_or_default();
        (a, b)
    };

    if account.is_empty() || bank.is_empty() {
        return (StatusCode::BAD_REQUEST, "Thiếu thông tin tài khoản và ngân hàng").into_response();
    }

    let amount = params.am.or(params.amount).unwrap_or(0);
    let memo = params.tn.or(params.memo);
    let name = params.bn.or(params.name);

    let html = render_interactive_bank_pay_hub_html(
        &bank,
        &account,
        amount,
        memo.as_deref(),
        name.as_deref(),
        params.app.as_deref(),
    );

    Html(html).into_response()
}

// ---------------------------------------------------------------------------
// REST API Handlers
// ---------------------------------------------------------------------------

async fn api_generate_post_handler(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Json(body): Json<GenerateApiRequest>,
) -> Response {
    let host = headers.get("host").and_then(|h| h.to_str().ok());
    let base_url = state.config.resolve_base_url(host);

    let amt = body.amount.unwrap_or(0);
    let payload = match build_vietqr_payload(&body.bank, &body.account, amt, body.memo.as_deref(), body.account_name.as_deref()) {
        Ok(p) => p,
        Err(e) => return (StatusCode::BAD_REQUEST, Json(serde_json::json!({ "success": false, "error": e.to_string() }))).into_response(),
    };

    let norm_bank = normalize_bank_code_for_qr(&body.bank);
    let clean_acc = sanitize_vietqr_account(&body.account);
    let tpl = body.template.as_deref().unwrap_or("compact2");

    let quicklink_url = format!("{}/image/{}-{}-{}.png?amount={}", base_url, norm_bank, clean_acc, tpl, amt);
    let deeplink_url = bank_app_launch_url_for_app(Some(&base_url), "mb", &norm_bank, &clean_acc, amt, body.memo.as_deref(), body.account_name.as_deref());

    Json(GenerateApiResponse {
        success: true,
        payload,
        qr_image_url: quicklink_url.clone(),
        quicklink_url,
        deeplink_url,
    }).into_response()
}

async fn api_generate_get_handler(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Query(params): Query<QrQueryParams>,
) -> Response {
    let host = headers.get("host").and_then(|h| h.to_str().ok());
    let base_url = state.config.resolve_base_url(host);

    let bank = match params.bank {
        Some(b) => b,
        None => return (StatusCode::BAD_REQUEST, Json(serde_json::json!({ "success": false, "error": "Missing parameter: bank" }))).into_response(),
    };
    let acc = match params.account.or(params.acc) {
        Some(a) => a,
        None => return (StatusCode::BAD_REQUEST, Json(serde_json::json!({ "success": false, "error": "Missing parameter: account" }))).into_response(),
    };

    let amt = params.amount.unwrap_or(0);
    let memo = params.add_info_camel.or(params.add_info).or(params.memo).or(params.des);
    let name = params.account_name_camel.or(params.name);

    let payload = match build_vietqr_payload(&bank, &acc, amt, memo.as_deref(), name.as_deref()) {
        Ok(p) => p,
        Err(e) => return (StatusCode::BAD_REQUEST, Json(serde_json::json!({ "success": false, "error": e.to_string() }))).into_response(),
    };

    let norm_bank = normalize_bank_code_for_qr(&bank);
    let clean_acc = sanitize_vietqr_account(&acc);
    let tpl = params.template.as_deref().unwrap_or("compact2");

    let quicklink_url = format!("{}/image/{}-{}-{}.png?amount={}", base_url, norm_bank, clean_acc, tpl, amt);
    let deeplink_url = bank_app_launch_url_for_app(Some(&base_url), "mb", &norm_bank, &clean_acc, amt, memo.as_deref(), name.as_deref());

    Json(GenerateApiResponse {
        success: true,
        payload,
        qr_image_url: quicklink_url.clone(),
        quicklink_url,
        deeplink_url,
    }).into_response()
}

async fn api_decode_post_handler(Json(body): Json<DecodeApiRequest>) -> impl IntoResponse {
    let decoded = decode_vietqr_payload(&body.payload);
    Json(decoded)
}

#[derive(Debug, Deserialize)]
pub struct DecodeGetParams {
    pub payload: String,
}

async fn api_decode_get_handler(Query(params): Query<DecodeGetParams>) -> impl IntoResponse {
    let decoded = decode_vietqr_payload(&params.payload);
    Json(decoded)
}

async fn api_banks_handler() -> impl IntoResponse {
    Json(get_all_banks())
}

async fn api_bank_detail_handler(Path(id): Path<String>) -> Response {
    match find_bank(&id) {
        Some(b) => Json(b).into_response(),
        None => (StatusCode::NOT_FOUND, "Bank not found").into_response(),
    }
}

async fn api_bank_logo_handler(Path(id): Path<String>) -> Response {
    let clean = id.trim_end_matches(".png");
    let file_path = format!("server/assets/banks/{}.png", clean);
    if let Ok(bytes) = std::fs::read(&file_path) {
        let mut headers = HeaderMap::new();
        headers.insert(header::CONTENT_TYPE, "image/png".parse().unwrap());
        headers.insert(header::CACHE_CONTROL, "public, max-age=604800".parse().unwrap());
        (StatusCode::OK, headers, bytes).into_response()
    } else {
        (StatusCode::NOT_FOUND, "Logo not found").into_response()
    }
}

async fn api_deeplinks_handler() -> impl IntoResponse {
    Json(get_all_deeplinks())
}

#[derive(Debug, Deserialize)]
pub struct LaunchQueryParams {
    pub app: String,
    pub bank: String,
    pub account: String,
    pub amount: Option<i64>,
    pub memo: Option<String>,
    pub name: Option<String>,
}

async fn api_deeplink_launch_handler(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Query(params): Query<LaunchQueryParams>,
) -> Response {
    let host = headers.get("host").and_then(|h| h.to_str().ok());
    let base_url = state.config.resolve_base_url(host);

    match bank_app_launch_url_for_app(
        Some(&base_url),
        &params.app,
        &params.bank,
        &params.account,
        params.amount.unwrap_or(0),
        params.memo.as_deref(),
        params.name.as_deref(),
    ) {
        Some(url) => Json(serde_json::json!({
            "success": true,
            "launch_url": url,
            "app": params.app,
        })).into_response(),
        None => (StatusCode::NOT_FOUND, "Deeplink app not found").into_response(),
    }
}

async fn api_pay_handler(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Query(params): Query<PayQueryParams>,
) -> Response {
    let host = headers.get("host").and_then(|h| h.to_str().ok());
    let base_url = state.config.resolve_base_url(host);

    let (account, bank) = if let Some(ref ba) = params.ba {
        match parse_ba_param(ba) {
            Some(pair) => pair,
            None => return (StatusCode::BAD_REQUEST, "Invalid ba param (format: acc@bank)").into_response(),
        }
    } else {
        let b = params.bank.unwrap_or_default();
        let a = params.account.or(params.acc).unwrap_or_default();
        (a, b)
    };

    if account.is_empty() || bank.is_empty() {
        return (StatusCode::BAD_REQUEST, "Missing account and bank").into_response();
    }

    let amt = params.am.or(params.amount).unwrap_or(0);
    let memo = params.tn.or(params.memo);
    let name = params.bn.or(params.name);

    let norm_bank = normalize_bank_code_for_qr(&bank);
    let clean_acc = sanitize_vietqr_account(&account);

    let payload = match build_vietqr_payload(&norm_bank, &clean_acc, amt, memo.as_deref(), name.as_deref()) {
        Ok(p) => p,
        Err(e) => return (StatusCode::BAD_REQUEST, Json(serde_json::json!({ "error": e.to_string() }))).into_response(),
    };

    let qr_image_url = format!("{}/image/{}-{}-compact2.png?amount={}", base_url, norm_bank, clean_acc, amt);
    let app_target = params.app.as_deref().unwrap_or("mb");
    let launch_url = bank_app_launch_url_for_app(Some(&base_url), app_target, &norm_bank, &clean_acc, amt, memo.as_deref(), name.as_deref());

    Json(serde_json::json!({
        "payload": payload,
        "qr_image_url": qr_image_url,
        "launch_url": launch_url,
    })).into_response()
}

async fn discovery_handler(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
) -> impl IntoResponse {
    let host = headers.get("host").and_then(|h| h.to_str().ok());
    let base_url = state.config.resolve_base_url(host);
    Json(serde_json::json!({
        "gateway": base_url,
        "version": "1.0.0",
        "supported_services": [
            "vietqr_napas247",
            "vnpay_qr",
            "momo_qr",
            "zalopay_qr",
            "shopeepay_qr",
            "evn_qr",
            "deeplink_intent",
            "quicklink_images"
        ]
    }))
}
