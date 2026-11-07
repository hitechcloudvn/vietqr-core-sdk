#!/usr/bin/env bash
set -euo pipefail

if [ "$EUID" -ne 0 ]; then
  echo "Vui lòng chạy script với quyền root (sudo ./uninstall.sh)"
  exit 1
fi

echo "Đang gỡ bỏ VietQR Gateway..."
systemctl stop vietqr.service 2>/dev/null || true
systemctl disable vietqr.service 2>/dev/null || true
rm -f /etc/systemd/system/vietqr.service
systemctl daemon-reload

rm -rf /opt/vietqr
rm -rf /etc/vietqr
rm -rf /var/log/vietqr

userdel vietqr 2>/dev/null || true

echo "Đã gỡ bỏ VietQR Gateway hoàn tất."
