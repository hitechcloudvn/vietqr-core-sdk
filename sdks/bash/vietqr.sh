#!/usr/bin/env bash
# VietQR Core SDK for Bash / Shell scripting

vietqr_quicklink() {
  local bank="$1"
  local account="$2"
  local template="${3:-compact2}"
  local amount="${4:-0}"
  local memo="${5:-}"
  local format="${6:-png}"
  local base_url="${7:-/image}"

  local ext=".png"
  if [[ "${format,,}" == "svg" ]]; then
    ext=".svg"
  fi

  local base="${base_url%/}"
  local slug="${bank}-${account}-${template}${ext}"
  local query=""

  if [[ "$amount" -gt 0 ]]; then
    query="?amount=${amount}"
  fi
  if [[ -n "$memo" ]]; then
    if [[ -n "$query" ]]; then
      query="${query}&addInfo=${memo}"
    else
      query="?addInfo=${memo}"
    fi
  fi

  echo "${base}/${slug}${query}"
}

vnpay_hash() {
  local secret="$1"
  local data="$2"
  echo -n "$data" | openssl dgst -sha512 -hmac "$secret" | awk '{print $NF}'
}
