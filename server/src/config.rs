use std::env;

#[derive(Debug, Clone)]
#[allow(dead_code)]
pub struct AppConfig {
    pub port: u16,
    pub domain: Option<String>,
    pub scheme: String,
    pub api_keys: Vec<String>,
}

impl AppConfig {
    pub fn from_env() -> Self {
        let port = env::var("PORT")
            .or_else(|_| env::var("VIETQR_PORT"))
            .ok()
            .and_then(|p| p.parse().ok())
            .unwrap_or(8080);

        let domain = env::var("DOMAIN")
            .or_else(|_| env::var("VIETQR_DOMAIN"))
            .ok()
            .map(|d| d.trim().trim_end_matches('/').to_string())
            .filter(|d| !d.is_empty());

        let scheme = env::var("SCHEME")
            .or_else(|_| env::var("VIETQR_SCHEME"))
            .unwrap_or_else(|_| if domain.is_some() { "https".to_string() } else { "http".to_string() });

        let api_keys = env::var("VIETQR_API_KEYS")
            .unwrap_or_default()
            .split(',')
            .map(|s| s.trim().to_string())
            .filter(|s| !s.is_empty())
            .collect();

        Self {
            port,
            domain,
            scheme,
            api_keys,
        }
    }

    /// Resolve the base public URL (e.g. "https://qr.mydomain.vn" or "http://localhost:8080")
    pub fn resolve_base_url(&self, host_header: Option<&str>) -> String {
        if let Some(ref d) = self.domain {
            if d.starts_with("http://") || d.starts_with("https://") {
                return d.clone();
            }
            return format!("{}://{}", self.scheme, d);
        }

        if let Some(host) = host_header {
            if !host.trim().is_empty() {
                return format!("{}://{}", self.scheme, host.trim());
            }
        }

        format!("http://localhost:{}", self.port)
    }

    pub fn is_api_key_valid(&self, key: Option<&str>) -> bool {
        if self.api_keys.is_empty() {
            return true; // No keys required (public mode)
        }
        match key {
            Some(k) => self.api_keys.iter().any(|valid| valid == k.trim()),
            None => false,
        }
    }
}
