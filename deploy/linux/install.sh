#!/usr/bin/env bash
# ==============================================================================
# VietQR Gateway & SaaS Linux Automated Installer
# Hỗ trợ: Ubuntu, Debian, CentOS, RHEL, Rocky, AlmaLinux, Fedora, Alpine
# Kiến trúc: x86_64, aarch64 (ARM64), armv7l (ARM), i686 (x86)
# ==============================================================================

set -euo pipefail

RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

INSTALL_DIR="/opt/vietqr"
CONFIG_DIR="/etc/vietqr"
SERVICE_NAME="vietqr"
SERVICE_USER="vietqr"
REPO_OWNER="vietqr"
REPO_NAME="vietqr-core-sdk"

DOMAIN=""
PORT=8080
SETUP_SSL=false
SETUP_NGINX=false
SETUP_CADDY=false

echo -e "${CYAN}================================================================${NC}"
echo -e "${GREEN}   🚀 CÀI ĐẶT VIETQR GATEWAY & SAAS ENGINE TRÊN LINUX 🚀        ${NC}"
echo -e "${CYAN}================================================================${NC}"

# 1. Kiểm tra quyền root
if [ "$EUID" -ne 0 ]; then
  echo -e "${RED}[ERROR] Vui lòng chạy script với quyền root (sudo ./install.sh)${NC}"
  exit 1
fi

# 2. Xử lý tham số dòng lệnh
while [[ $# -gt 0 ]]; do
  case $1 in
    --domain)
      DOMAIN="$2"
      shift 2
      ;;
    --port)
      PORT="$2"
      shift 2
      ;;
    --ssl)
      SETUP_SSL=true
      shift
      ;;
    --nginx)
      SETUP_NGINX=true
      shift
      ;;
    --caddy)
      SETUP_CADDY=true
      shift
      ;;
    *)
      shift
      ;;
  esac
done

# 3. Nhận diện kiến trúc CPU
ARCH=$(uname -m)
case "$ARCH" in
  x86_64|amd64)
    TARGET_ARCH="x86_64-unknown-linux-musl"
    ARCH_NAME="x64"
    ;;
  aarch64|arm64)
    TARGET_ARCH="aarch64-unknown-linux-musl"
    ARCH_NAME="arm64"
    ;;
  armv7*|armhf)
    TARGET_ARCH="armv7-unknown-linux-musleabihf"
    ARCH_NAME="armv7"
    ;;
  i386|i686)
    TARGET_ARCH="i686-unknown-linux-musl"
    ARCH_NAME="x86"
    ;;
  *)
    echo -e "${RED}[ERROR] Kiến trúc CPU '$ARCH' chưa được hỗ trợ tự động.${NC}"
    exit 1
    ;;
esac

echo -e "${BLUE}[INFO] Phát hiện kiến trúc hệ điều hành: ${CYAN}${ARCH} (${ARCH_NAME})${NC}"

# 4. Tạo người dùng hệ thống unprivileged
if ! id -u "$SERVICE_USER" >/dev/null 2>&1; then
  echo -e "${BLUE}[INFO] Đang tạo người dùng hệ thống '${SERVICE_USER}'...${NC}"
  useradd --system --no-create-home --shell /bin/false "$SERVICE_USER" || true
fi

# 5. Tạo các thư mục cài đặt
echo -e "${BLUE}[INFO] Tạo thư mục cài đặt: ${INSTALL_DIR} và ${CONFIG_DIR}...${NC}"
mkdir -p "$INSTALL_DIR"
mkdir -p "$INSTALL_DIR/assets"
mkdir -p "$CONFIG_DIR"
mkdir -p /var/log/vietqr

# 6. Sao chép hoặc tải binary và assets
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SDK_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"

if [ -f "$SDK_ROOT/server/target/release/vietqr-gateway" ]; then
  echo -e "${GREEN}[OK] Tìm thấy binary cục bộ, đang sao chép...${NC}"
  cp "$SDK_ROOT/server/target/release/vietqr-gateway" "$INSTALL_DIR/vietqr-gateway"
elif [ -f "$SCRIPT_DIR/vietqr-gateway" ]; then
  echo -e "${GREEN}[OK] Sử dụng file binary trong thư mục hiện tại...${NC}"
  cp "$SCRIPT_DIR/vietqr-gateway" "$INSTALL_DIR/vietqr-gateway"
else
  LATEST_URL="https://github.com/${REPO_OWNER}/${REPO_NAME}/releases/latest/download/vietqr-gateway-${TARGET_ARCH}.tar.gz"
  echo -e "${YELLOW}[DOWNLOAD] Đang tải binary bản dựng sẵn từ GitHub Release (${TARGET_ARCH})...${NC}"
  curl -sSL "$LATEST_URL" -o /tmp/vietqr.tar.gz || {
    echo -e "${RED}[WARN] Không thể tải tự động từ Release. Nếu bạn có sẵn binary, hãy đặt vào $INSTALL_DIR/vietqr-gateway${NC}"
  }
  if [ -f /tmp/vietqr.tar.gz ]; then
    tar -xzf /tmp/vietqr.tar.gz -C "$INSTALL_DIR/"
    rm -f /tmp/vietqr.tar.gz
  fi
fi

# Sao chép assets (bank logos, fonts, brand) vào thư mục cài đặt
if [ -d "$SDK_ROOT/server/assets" ]; then
  cp -r "$SDK_ROOT/server/assets"/* "$INSTALL_DIR/assets/"
elif [ -d "$SDK_ROOT/assets" ]; then
  cp -r "$SDK_ROOT/assets"/* "$INSTALL_DIR/assets/"
fi

# Phân quyền thực thi
chmod +x "$INSTALL_DIR/vietqr-gateway" 2>/dev/null || true
chown -R "$SERVICE_USER":"$SERVICE_USER" "$INSTALL_DIR"
chown -R "$SERVICE_USER":"$SERVICE_USER" /var/log/vietqr

# 7. Nhập thông tin cấu hình Domain nếu chưa có
if [ -z "$DOMAIN" ]; then
  echo ""
  read -r -p "👉 Nhập tên miền (Domain) của bạn (ví dụ: qr.company.vn hoặc Enter để dùng IP): " INPUT_DOMAIN
  DOMAIN="${INPUT_DOMAIN:-}"
fi

# 8. Cấu hình file môi trường /etc/vietqr/vietqr.env
cat <<EOF > "$CONFIG_DIR/vietqr.env"
# VietQR Gateway & SaaS Production Environment
PORT=${PORT}
VIETQR_PORT=${PORT}
DOMAIN=${DOMAIN}
VIETQR_DOMAIN=${DOMAIN}
SCHEME=$([ -n "$DOMAIN" ] && echo "https" || echo "http")
VIETQR_SCHEME=$([ -n "$DOMAIN" ] && echo "https" || echo "http")
RUST_LOG=vietqr_gateway=info,tower_http=info
EOF
chown -R "$SERVICE_USER":"$SERVICE_USER" "$CONFIG_DIR"
chmod 600 "$CONFIG_DIR/vietqr.env"

# 9. Cài đặt Systemd Service
echo -e "${BLUE}[INFO] Đang cài đặt dịch vụ systemd ${SERVICE_NAME}.service...${NC}"
cat <<EOF > "/etc/systemd/system/${SERVICE_NAME}.service"
[Unit]
Description=VietQR Gateway & Self-Hosted PaaS/SaaS Service
After=network.target network-online.target
Wants=network-online.target

[Service]
Type=simple
User=${SERVICE_USER}
Group=${SERVICE_USER}
WorkingDirectory=${INSTALL_DIR}
ExecStart=${INSTALL_DIR}/vietqr-gateway
EnvironmentFile=${CONFIG_DIR}/vietqr.env
Restart=always
RestartSec=5s

ProtectSystem=full
ProtectHome=true
NoNewPrivileges=true
PrivateTmp=true

LimitNOFILE=65535
LimitNPROC=4096

StandardOutput=journal
StandardError=journal
SyslogIdentifier=vietqr

[Install]
WantedBy=multi-user.target
EOF

systemctl daemon-reload
systemctl enable "$SERVICE_NAME"
systemctl restart "$SERVICE_NAME"

echo -e "${GREEN}[OK] Dịch vụ ${SERVICE_NAME} đã được kích hoạt và khởi chạy!${NC}"

# 10. Tùy chọn cấu hình Domain Reverse Proxy (Caddy / Nginx)
if [ -n "$DOMAIN" ]; then
  echo -e "\n${CYAN}--- CẤU HÌNH TÊN MIỀN & SSL TỰ ĐỘNG ---${NC}"
  echo -e "Tên miền: ${GREEN}${DOMAIN}${NC}"
  echo -e "Cổng nội bộ: ${GREEN}${PORT}${NC}"
  
  if command -v caddy >/dev/null 2>&1; then
    echo -e "${BLUE}[INFO] Phát hiện máy chủ Caddy, đang cập nhật cấu hình...${NC}"
    cat <<EOF >> /etc/caddy/Caddyfile

${DOMAIN} {
    reverse_proxy localhost:${PORT}
    encode gzip zstd
}
EOF
    systemctl reload caddy || systemctl restart caddy
    echo -e "${GREEN}[OK] Caddy đã cấu hình tự động SSL Let's Encrypt cho https://${DOMAIN}!${NC}"
  elif command -v nginx >/dev/null 2>&1; then
    echo -e "${BLUE}[INFO] Phát hiện máy chủ Nginx, đang tạo virtual host...${NC}"
    cat <<EOF > "/etc/nginx/conf.d/${DOMAIN}.conf"
server {
    listen 80;
    server_name ${DOMAIN};

    location / {
        proxy_pass http://127.0.0.1:${PORT};
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }
}
EOF
    nginx -t && systemctl reload nginx
    echo -e "${GREEN}[OK] Nginx đã thiết lập vhost cho ${DOMAIN}.${NC}"
    echo -e "${YELLOW}👉 Chạy lệnh sau để nhận chứng chỉ SSL Let's Encrypt miễn phí: certbot --nginx -d ${DOMAIN}${NC}"
  fi
fi

echo -e "\n${GREEN}================================================================${NC}"
echo -e "${GREEN}🎉 CÀI ĐẶT THÀNH CÔNG VIETQR GATEWAY!                           ${NC}"
echo -e "${GREEN}================================================================${NC}"
echo -e "👉 Kiểm tra trạng thái: ${CYAN}systemctl status ${SERVICE_NAME}${NC}"
echo -e "👉 Xem log thời gian thực: ${CYAN}journalctl -u ${SERVICE_NAME} -f${NC}"
echo -e "👉 Truy cập Web Studio: ${CYAN}$([ -n "$DOMAIN" ] && echo "https://${DOMAIN}" || echo "http://$(hostname -I | awk '{print $1}'):${PORT}")${NC}"
echo -e "👉 Tạo QR qua link: ${CYAN}$([ -n "$DOMAIN" ] && echo "https://${DOMAIN}" || echo "http://localhost:${PORT}")/image/970422-0352350917-compact2.png?amount=50000${NC}"
echo -e "👉 Deeplink Hub: ${CYAN}$([ -n "$DOMAIN" ] && echo "https://${DOMAIN}" || echo "http://localhost:${PORT}")/qr/pay?ba=0352350917@MB&am=50000${NC}"
