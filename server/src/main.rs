mod config;
mod emvco;
mod canvas;
mod svg_renderer;
mod png_encoder;
mod banks;
mod deeplink;
mod pay_hub;
mod routes;
mod ui;

use axum::extract::DefaultBodyLimit;
use std::net::SocketAddr;
use std::sync::Arc;
use tower_http::cors::{Any, CorsLayer};
use tower_http::trace::TraceLayer;
use tracing_subscriber::{layer::SubscriberExt, util::SubscriberInitExt};

use crate::config::AppConfig;
use crate::routes::{app_router, AppState};

#[tokio::main]
async fn main() -> anyhow::Result<()> {
    tracing_subscriber::registry()
        .with(
            tracing_subscriber::EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| "vietqr_gateway=info,tower_http=info".into()),
        )
        .with(tracing_subscriber::fmt::layer())
        .init();

    let config = AppConfig::from_env();
    let port = config.port;

    tracing::info!("Starting VietQR Gateway & SaaS Engine...");
    if let Some(ref d) = config.domain {
        tracing::info!("🌐 Configured Public Domain: {}://{}", config.scheme, d);
    } else {
        tracing::info!("🌐 Running in local development mode (no external domain set)");
    }

    let state = Arc::new(AppState { config });

    let cors = CorsLayer::new()
        .allow_origin(Any)
        .allow_methods(Any)
        .allow_headers(Any);

    let app = app_router(state)
        .layer(DefaultBodyLimit::max(4 * 1024 * 1024))
        .layer(cors)
        .layer(TraceLayer::new_for_http());

    let addr = SocketAddr::from(([0, 0, 0, 0], port));
    tracing::info!("🚀 VietQR Gateway listening on http://{}", addr);

    let listener = tokio::net::TcpListener::bind(addr).await?;
    axum::serve(listener, app).await?;

    Ok(())
}
