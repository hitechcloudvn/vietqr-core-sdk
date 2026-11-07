use std::env;

#[derive(Debug, Clone)]
#[allow(dead_code)]
pub struct AppConfig {
    pub port: u16,
    pub domain: Option<String>,
    pub scheme: String,
    pub api_keys: Vec<String>,
    pub redirect_raster_to_svg: bool,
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

        let redirect_raster_to_svg = env::var("REDIRECT_RASTER_TO_SVG")
            .map(|v| {
                let s = v.trim().to_ascii_lowercase();
                s == "1" || s == "true" || s == "yes" || s == "on"
            })
            .unwrap_or(false);

        Self {
            port,
            domain,
            scheme,
            api_keys,
            redirect_raster_to_svg,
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

    #[allow(dead_code)]
    pub fn is_api_key_valid(&self, key: Option<&str>) -> bool {
        if self.api_keys.is_empty() {
            return true; // No keys required (public mode)
        }
        match key {
            Some(k) => self.api_keys.iter().any(|valid| valid == k.trim()),
            None => false,
        }
    }

    /// Detect mobile user agent (iOS, Android, banking apps, etc.)
    pub fn is_mobile_user_agent(user_agent: Option<&str>) -> bool {
        let ua = match user_agent {
            Some(u) => u.to_ascii_lowercase(),
            None => return false,
        };

        ua.contains("mobile")
            || ua.contains("android")
            || ua.contains("iphone")
            || ua.contains("ipad")
            || ua.contains("ipod")
            || ua.contains("dalvik")
            || ua.contains("okhttp")
            || ua.contains("cfnetwork")
            || ua.contains("darwin")
            || ua.contains("dart")
            || ua.contains("ktor")
            || ua.contains("alamofire")
            || ua.contains("vietinbank")
            || ua.contains("mbbank")
            || ua.contains("vcb")
            || ua.contains("techcombank")
            || ua.contains("vnpay")
            || ua.contains("momo")
            || ua.contains("zalopay")
    }
}
