/**
 * VietQR Studio & Polyglot SDK Core Engine (Client-Side & Hybrid Gateway)
 * Author: HiTechCloud Vietnam <contact@hitechcloud.vn>
 * License: MIT
 */

// Banks and Deeplinks Datasets
let banks = [];
let deeplinks = [];

// App State
const state = {
  serviceType: 'QRIBFTTA', // QRIBFTTA | QRIBFTTC
  selectedBank: null,
  accountNumber: '0352350917',
  accountName: 'NGUYEN VAN A',
  amount: 50000,
  memo: 'UNG HO VIETQR',
  template: 'compact2',
  primaryColor: '#047857',
  rawPayload: '',
  generatedSvg: '',
  activeTab: 'generator',
  currentLang: 'nodejs',
  theme: 'dark'
};

// CRC16-CCITT (False, poly 0x1021, init 0xFFFF)
function crc16(str) {
  let crc = 0xffff;
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    crc ^= c << 8;
    for (let j = 0; j < 8; j++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

function tlv(tag, val) {
  const len = String(val.length).padStart(2, '0');
  return `${tag}${len}${val}`;
}

function stripAccents(str) {
  if (!str) return '';
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D');
}

function sanitizeName(name) {
  if (!name) return '';
  return stripAccents(name)
    .toUpperCase()
    .replace(/[^A-Z0-9 ]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 25);
}

function sanitizeMemo(memo) {
  if (!memo) return '';
  return stripAccents(memo)
    .replace(/[^a-zA-Z0-9 -_]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 50);
}

// Number to Vietnamese words
function numberToVietnameseWords(num) {
  if (!num || num <= 0) return '';
  const digits = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];
  const units = ['', 'nghìn', 'triệu', 'tỷ', 'nghìn tỷ', 'triệu tỷ'];

  function readGroup(g) {
    const h = Math.floor(g / 100);
    const t = Math.floor((g % 100) / 10);
    const o = g % 10;
    let res = '';
    if (h > 0 || g >= 100) {
      res += digits[h] + ' trăm ';
    }
    if (t > 1) {
      res += digits[t] + ' mươi ';
      if (o === 1) res += 'mốt ';
      else if (o === 5) res += 'lăm ';
      else if (o > 0) res += digits[o] + ' ';
    } else if (t === 1) {
      res += 'mười ';
      if (o === 5) res += 'lăm ';
      else if (o > 0) res += digits[o] + ' ';
    } else if (o > 0) {
      if (h > 0) res += 'lẻ ';
      res += digits[o] + ' ';
    }
    return res.trim();
  }

  let strNum = Math.floor(num).toString();
  let groups = [];
  while (strNum.length > 0) {
    groups.push(parseInt(strNum.slice(-3), 10));
    strNum = strNum.slice(0, -3);
  }

  let words = [];
  for (let i = groups.length - 1; i >= 0; i--) {
    const g = groups[i];
    if (g > 0) {
      words.push(readGroup(g) + ' ' + units[i]);
    }
  }
  let result = words.join(' ').trim();
  if (result.length > 0) {
    result = result.charAt(0).toUpperCase() + result.slice(1) + ' đồng';
  }
  return result;
}

// Build VietQR EMVCo string
function buildVietQrPayload(bankBin, account, amount, memo, name, serviceType) {
  const cleanAcc = account.replace(/[^a-zA-Z0-9]/g, '');
  const cleanBin = bankBin.replace(/[^0-9]/g, '');
  const svc = serviceType === 'QRIBFTTC' ? 'QRIBFTTC' : 'QRIBFTTA';

  const subAcc = tlv('00', cleanBin) + tlv('01', cleanAcc);
  const tag38 = tlv('00', 'A000000727') + tlv('01', subAcc) + tlv('02', svc);

  let buf = '';
  buf += tlv('00', '01');
  buf += tlv('01', amount && amount > 0 ? '12' : '11');
  buf += tlv('38', tag38);
  buf += tlv('53', '704');

  if (amount && amount > 0) {
    buf += tlv('54', Math.floor(amount).toString());
  }

  buf += tlv('58', 'VN');

  const cleanName = sanitizeName(name);
  if (cleanName) {
    buf += tlv('59', cleanName);
  }

  const cleanMemo = sanitizeMemo(memo);
  if (cleanMemo) {
    buf += tlv('62', tlv('08', cleanMemo));
  }

  buf += '6304';
  const crc = crc16(buf);
  return buf + crc;
}

// Decode EMVCo TLV
function parseTLV(raw) {
  const items = [];
  let idx = 0;
  while (idx + 4 <= raw.length) {
    const tag = raw.substring(idx, idx + 2);
    const len = parseInt(raw.substring(idx + 2, idx + 4), 10);
    if (isNaN(len)) break;
    const start = idx + 4;
    const end = start + len;
    if (end > raw.length) break;
    const val = raw.substring(start, end);
    items.push({ tag, length: len, value: val });
    idx = end;
  }
  return items;
}

function decodeVietQrPayload(payload) {
  const trimmed = (payload || '').trim();
  if (trimmed.length < 8) return { isValid: false };

  const dataLen = trimmed.length - 4;
  const dataPart = trimmed.substring(0, dataLen);
  const rawCrc = trimmed.substring(dataLen);
  const expectedCrc = crc16(dataPart);
  const isValid = rawCrc.toUpperCase() === expectedCrc.toUpperCase();

  const decoded = {
    isValid,
    rawCrc,
    expectedCrc,
    version: null,
    initMethod: null,
    bin: null,
    account: null,
    serviceType: null,
    amount: null,
    memo: null,
    name: null,
    currency: null,
    country: null,
    terminal: null,
    billNumber: null,
    bankInfo: null
  };

  const root = parseTLV(dataPart);
  for (const item of root) {
    switch (item.tag) {
      case '00': decoded.version = item.value; break;
      case '01': decoded.initMethod = item.value === '12' ? 'Dynamic' : 'Static'; break;
      case '26':
      case '38': {
        const sub = parseTLV(item.value);
        for (const s of sub) {
          if (s.tag === '01') {
            const accTlvs = parseTLV(s.value);
            for (const a of accTlvs) {
              if (a.tag === '00') decoded.bin = a.value;
              if (a.tag === '01') decoded.account = a.value;
            }
          } else if (s.tag === '02') {
            decoded.serviceType = s.value;
          }
        }
        break;
      }
      case '53': decoded.currency = item.value === '704' ? 'VND (704)' : item.value; break;
      case '54': decoded.amount = parseInt(item.value, 10); break;
      case '58': decoded.country = item.value; break;
      case '59': decoded.name = item.value; break;
      case '62': {
        const add = parseTLV(item.value);
        for (const a of add) {
          if (a.tag === '01') decoded.billNumber = a.value;
          if (a.tag === '07') decoded.terminal = a.value;
          if (a.tag === '08') decoded.memo = a.value;
        }
        break;
      }
    }
  }

  if (decoded.bin && banks.length > 0) {
    decoded.bankInfo = banks.find(b => b.bin === decoded.bin);
  }

  return decoded;
}

// Generate client-side SVG vector card for 7 templates
function generateVectorSvg(template, payload, bank, account, amount, memo, name, primaryColor) {
  const bankName = bank ? (bank.shortName || bank.code) : 'Ngân hàng';
  const bankFullName = bank ? bank.name : '';
  const bankBin = bank ? bank.bin : '';
  const bankLogoUrl = bank && bank.logo ? bank.logo : '';
  const formattedAmount = amount && amount > 0 ? Number(amount).toLocaleString('vi-VN') + ' đ' : '';
  const formattedAcc = account.replace(/(.{4})/g, '$1 ').trim();
  const primary = primaryColor || '#047857';

  // Make pure QR Code Matrix Path via hidden QRCode container
  const tempDiv = document.createElement('div');
  new QRCode(tempDiv, {
    text: payload,
    width: 280,
    height: 280,
    correctLevel: QRCode.CorrectLevel.M
  });

  const canvas = tempDiv.querySelector('canvas');
  let qrDataUrl = '';
  if (canvas) {
    qrDataUrl = canvas.toDataURL('image/png');
  }

  if (template === 'qr_only') {
    return `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 320" width="320" height="320">
        <rect width="320" height="320" rx="16" fill="#ffffff" stroke="#e2e8f0" stroke-width="2"/>
        <image href="${qrDataUrl}" x="20" y="20" width="280" height="280" />
      </svg>
    `;
  }

  if (template === 'compact2') {
    return `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 620" width="460" height="620">
        <defs>
          <linearGradient id="headerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${primary}" />
            <stop offset="100%" stop-color="#0284c7" />
          </linearGradient>
          <filter id="cardShadow" x="-5%" y="-5%" width="110%" height="115%">
            <feDropShadow dx="0" dy="8" stdDeviation="12" flood-color="rgba(0,0,0,0.12)" />
          </filter>
        </defs>

        <!-- Card Container -->
        <rect x="10" y="10" width="440" height="600" rx="20" fill="#ffffff" stroke="#e2e8f0" stroke-width="2" filter="url(#cardShadow)"/>

        <!-- Header Banner -->
        <path d="M10 30 Q10 10 30 10 L430 10 Q450 10 450 30 L450 85 L10 85 Z" fill="url(#headerGrad)"/>
        
        <!-- Header Logos / Title -->
        <text x="30" y="45" font-family="Inter, sans-serif" font-size="18" font-weight="800" fill="#ffffff">VIETQR</text>
        <text x="30" y="65" font-family="Inter, sans-serif" font-size="11" font-weight="500" fill="rgba(255,255,255,0.85)">NAPAS 247 CHUYỂN NHANH</text>

        <rect x="340" y="25" width="85" height="42" rx="8" fill="#ffffff"/>
        ${bankLogoUrl ? `<image href="${bankLogoUrl}" x="345" y="28" width="75" height="36" preserveAspectRatio="xMidYMid meet" />` : `<text x="382" y="50" font-family="Inter, sans-serif" font-size="14" font-weight="700" fill="#0f172a" text-anchor="middle">${bank ? bank.code : 'BANK'}</text>`}

        <!-- QR Frame -->
        <rect x="85" y="105" width="290" height="290" rx="16" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1.5"/>
        <image href="${qrDataUrl}" x="95" y="115" width="270" height="270" />

        <!-- Card Details -->
        <g transform="translate(40, 420)">
          <!-- Beneficiary Name -->
          <text x="0" y="20" font-family="Inter, sans-serif" font-size="12" font-weight="600" fill="#64748b">CHỦ TÀI KHOẢN</text>
          <text x="0" y="44" font-family="Inter, sans-serif" font-size="17" font-weight="800" fill="#0f172a">${sanitizeName(name) || 'NGUYEN VAN A'}</text>

          <!-- Account Number & Bank -->
          <text x="0" y="75" font-family="Inter, sans-serif" font-size="12" font-weight="600" fill="#64748b">SỐ TÀI KHOẢN / THẺ</text>
          <text x="0" y="98" font-family="monospace" font-size="18" font-weight="700" fill="${primary}">${formattedAcc}</text>
          <text x="380" y="98" font-family="Inter, sans-serif" font-size="14" font-weight="700" fill="#334155" text-anchor="end">${bankName}</text>

          ${formattedAmount ? `
            <line x1="0" y1="115" x2="380" y2="115" stroke="#f1f5f9" stroke-width="1.5" />
            <text x="0" y="140" font-family="Inter, sans-serif" font-size="12" font-weight="600" fill="#64748b">SỐ TIỀN</text>
            <text x="380" y="142" font-family="Inter, sans-serif" font-size="20" font-weight="800" fill="#059669" text-anchor="end">${formattedAmount}</text>
          ` : ''}

          ${memo ? `
            <text x="0" y="${formattedAmount ? 165 : 130}" font-family="Inter, sans-serif" font-size="11" font-weight="600" fill="#64748b">NỘI DUNG:</text>
            <text x="65" y="${formattedAmount ? 165 : 130}" font-family="monospace" font-size="12" font-weight="600" fill="#0f172a">${sanitizeMemo(memo)}</text>
          ` : ''}
        </g>
      </svg>
    `;
  }

  // Fallback / Compact Template
  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 540" width="420" height="540">
      <rect width="420" height="540" rx="18" fill="#ffffff" stroke="#e2e8f0" stroke-width="2"/>
      <rect x="0" y="0" width="420" height="70" rx="18" fill="${primary}"/>
      <text x="25" y="42" font-family="Inter, sans-serif" font-size="18" font-weight="800" fill="#ffffff">VietQR · ${bankName}</text>
      <rect x="70" y="90" width="280" height="280" rx="12" fill="#ffffff" stroke="#f1f5f9" stroke-width="2"/>
      <image href="${qrDataUrl}" x="80" y="100" width="260" height="260" />
      <g transform="translate(30, 395)">
        <text x="0" y="20" font-family="Inter, sans-serif" font-size="12" fill="#64748b">NGƯỜI THỤ HƯỞNG</text>
        <text x="0" y="42" font-family="Inter, sans-serif" font-size="16" font-weight="800" fill="#0f172a">${sanitizeName(name) || 'NGUYEN VAN A'}</text>
        <text x="0" y="70" font-family="Inter, sans-serif" font-size="12" fill="#64748b">SỐ TÀI KHOẢN</text>
        <text x="0" y="92" font-family="monospace" font-size="18" font-weight="700" fill="${primary}">${formattedAcc}</text>
        ${formattedAmount ? `<text x="360" y="92" font-family="Inter, sans-serif" font-size="18" font-weight="800" fill="#059669" text-anchor="end">${formattedAmount}</text>` : ''}
      </g>
    </svg>
  `;
}

// HMAC-SHA512 using Web Crypto API for VNPay
async function hmacSha512(key, message) {
  const encoder = new TextEncoder();
  const keyData = encoder.encode(key);
  const msgData = encoder.encode(message);

  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    keyData,
    { name: 'HMAC', hash: 'SHA-512' },
    false,
    ['sign']
  );

  const signature = await crypto.subtle.sign('HMAC', cryptoKey, msgData);
  const hashArray = Array.from(new Uint8Array(signature));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// Polyglot SDK Code Snippets
function generateCodeSnippet(lang, bank, account, amount, memo, name) {
  const b = bank ? bank.code : 'MB';
  const amt = amount || 50000;
  const mem = memo || 'DON HANG 101';
  const accName = name || 'NGUYEN VAN A';

  switch (lang) {
    case 'nodejs':
      return `import { VietQR, QuickLink } from '@vietqr/core-sdk';

// 1. Tạo chuỗi chuẩn EMVCo TLV (NAPAS 247)
const payload = VietQR.build({
  bank: '${b}',
  account: '${account}',
  amount: ${amt},
  memo: '${mem}',
  accountName: '${accName}',
});
console.log('Payload:', payload);

// 2. Tạo link SVG/PNG tự động render vector
const ql = QuickLink.create('${b}', '${account}')
  .setAmount(${amt})
  .setMemo('${mem}')
  .setTemplate('compact2');

const svgUrl = ql.toSvgUrl('https://qr.yourdomain.vn');
console.log('SVG URL:', svgUrl);`;

    case 'python':
      return `from vietqr import VietQR

# Tạo mã VietQR chuẩn EMVCo
qr = (
    VietQR.create("${b}", "${account}")
    .with_amount(${amt})
    .with_memo("${mem}")
    .with_account_name("${accName}")
)

payload = qr.build()
print("Payload:", payload)

# Xuất link SVG/PNG vector
svg_url = qr.to_svg_url("compact2", "https://qr.yourdomain.vn")
print("SVG:", svg_url)`;

    case 'golang':
      return `package main

import (
    "fmt"
    "github.com/vietqr/vietqr-go"
)

func main() {
    req := vietqr.VietQrRequest{
        BankBinOrCode: "${b}",
        AccountNumber: "${account}",
        Amount:        ${amt},
        Memo:          "${mem}",
        AccountName:   "${accName}",
    }

    payload, err := vietqr.Build(req)
    if err != nil {
        panic(err)
    }
    fmt.Println("VietQR EMVCo:", payload)
}`;

    case 'php':
      return `<?php
require_once 'vendor/autoload.php';

use VietQR\\VietQR;

$qr = VietQR::create('${b}', '${account}')
    ->withAmount(${amt})
    ->withMemo('${mem}')
    ->withAccountName('${accName}');

$payload = $qr->build();
echo "Payload: " . $payload . PHP_EOL;

$svgUrl = $qr->toSvgUrl('compact2', 'https://qr.yourdomain.vn');
echo "SVG URL: " . $svgUrl;`;

    case 'csharp':
      return `using System;
using VietQR.Core;

class Program
{
    static void Main()
    {
        var qr = VietQR.Core.VietQR.Create("${b}", "${account}")
            .WithAmount(${amt})
            .WithMemo("${mem}")
            .WithAccountName("${accName}");

        string payload = qr.Build();
        Console.WriteLine($"EMVCo Payload: {payload}");

        string svgUrl = qr.ToSvgUrl("compact2", "https://qr.yourdomain.vn");
        Console.WriteLine($"SVG URL: {svgUrl}");
    }
}`;

    case 'rust':
      return `use vietqr::{build_payload, VietQrRequest};

fn main() {
    let req = VietQrRequest::new("${b}", "${account}")
        .amount(${amt})
        .memo("${mem}")
        .account_name("${accName}");

    let payload = build_payload(&req).unwrap();
    println!("VietQR Payload: {}", payload);
}`;

    case 'curl':
      return `# 1. Tạo mã QR qua REST API
curl -X POST https://qr.yourdomain.vn/api/v1/generate \\
  -H "Content-Type: application/json" \\
  -d '{
    "bank": "${b}",
    "account": "${account}",
    "amount": ${amt},
    "memo": "${mem}",
    "account_name": "${accName}",
    "template": "compact2"
  }'

# 2. Hoặc lấy ảnh SVG trực tiếp
curl "https://qr.yourdomain.vn/image/${b}-${account}-compact2.svg?amount=${amt}&addInfo=${encodeURIComponent(mem)}" -o qr.svg`;

    default:
      return '';
  }
}

// Toast notification
function showToast(msg) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2500);
}

// Init App
document.addEventListener('DOMContentLoaded', async () => {
  // Load data
  try {
    const banksRes = await fetch('./data/banks.json');
    banks = await banksRes.json();
    const deepRes = await fetch('./data/deeplinks.json');
    deeplinks = await deepRes.json();
  } catch (e) {
    console.warn('Fallback data loading error:', e);
  }

  // Pre-select MB
  state.selectedBank = banks.find(b => b.code === 'MB') || banks[0] || {
    code: 'MB',
    bin: '970422',
    shortName: 'MB Bank',
    name: 'Ngân hàng TMCP Quân đội',
    logo: './assets/banks/MB.png'
  };

  setupBankSearch();
  setupUIEvents();
  renderPreview();
  renderDeeplinks();
  renderCodeSnippet();
});

// Setup bank autocomplete search
function setupBankSearch() {
  const searchInput = document.getElementById('bankSearchInput');
  const dropdown = document.getElementById('bankDropdown');
  if (!searchInput || !dropdown) return;

  function renderBankList(filterText = '') {
    const clean = filterText.trim().toLowerCase();
    const filtered = banks.filter(b => {
      return (
        b.code.toLowerCase().includes(clean) ||
        b.bin.includes(clean) ||
        (b.shortName && b.shortName.toLowerCase().includes(clean)) ||
        (b.name && b.name.toLowerCase().includes(clean))
      );
    });

    dropdown.innerHTML = '';
    filtered.slice(0, 15).forEach(b => {
      const item = document.createElement('div');
      item.className = 'bank-item';
      item.innerHTML = `
        <img class="bank-logo" src="${b.logo || './assets/banks/' + b.code + '.png'}" alt="${b.code}" onerror="this.style.display='none'"/>
        <div class="bank-info">
          <div class="bank-short">${b.shortName || b.code} (${b.code}) - ${b.bin}</div>
          <div class="bank-full">${b.name}</div>
        </div>
      `;
      item.addEventListener('click', () => {
        state.selectedBank = b;
        searchInput.value = `${b.shortName || b.code} - ${b.code} (${b.bin})`;
        dropdown.style.display = 'none';
        renderPreview();
        renderCodeSnippet();
      });
      dropdown.appendChild(item);
    });
  }

  searchInput.value = `${state.selectedBank.shortName || state.selectedBank.code} - ${state.selectedBank.code} (${state.selectedBank.bin})`;

  searchInput.addEventListener('focus', () => {
    renderBankList(searchInput.value);
    dropdown.style.display = 'block';
  });

  searchInput.addEventListener('input', () => {
    renderBankList(searchInput.value);
    dropdown.style.display = 'block';
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.bank-search-container')) {
      dropdown.style.display = 'none';
    }
  });
}

// UI Event Handlers
function setupUIEvents() {
  // Tabs navigation
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      const pane = document.getElementById(target + 'Pane');
      if (pane) pane.classList.add('active');
      state.activeTab = target;
    });
  });

  // Service type switch (Account vs Card)
  document.querySelectorAll('#serviceTypeControl .seg-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#serviceTypeControl .seg-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.serviceType = btn.dataset.value;
      const accLabel = document.getElementById('accountLabel');
      if (accLabel) {
        accLabel.textContent = state.serviceType === 'QRIBFTTC' ? 'Số thẻ thụ hưởng (Card Number)' : 'Số tài khoản thụ hưởng (Account Number)';
      }
      renderPreview();
      renderCodeSnippet();
    });
  });

  // Inputs
  const accInput = document.getElementById('accountInput');
  if (accInput) {
    accInput.addEventListener('input', (e) => {
      state.accountNumber = e.target.value;
      renderPreview();
      renderCodeSnippet();
    });
  }

  const nameInput = document.getElementById('nameInput');
  if (nameInput) {
    nameInput.addEventListener('input', (e) => {
      state.accountName = e.target.value;
      renderPreview();
      renderCodeSnippet();
    });
  }

  const amountInput = document.getElementById('amountInput');
  const amountWords = document.getElementById('amountWords');
  if (amountInput) {
    amountInput.addEventListener('input', (e) => {
      const val = parseInt(e.target.value.replace(/[^0-9]/g, ''), 10) || 0;
      state.amount = val;
      if (amountWords) {
        amountWords.textContent = numberToVietnameseWords(val);
      }
      renderPreview();
      renderCodeSnippet();
    });
  }

  const memoInput = document.getElementById('memoInput');
  if (memoInput) {
    memoInput.addEventListener('input', (e) => {
      state.memo = e.target.value;
      renderPreview();
      renderCodeSnippet();
    });
  }

  // Template cards
  document.querySelectorAll('.template-card').forEach(card => {
    card.addEventListener('click', () => {
      document.querySelectorAll('.template-card').forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      state.template = card.dataset.template;
      renderPreview();
    });
  });

  // Color swatches
  document.querySelectorAll('.color-swatch').forEach(swatch => {
    swatch.addEventListener('click', () => {
      document.querySelectorAll('.color-swatch').forEach(s => s.classList.remove('active'));
      swatch.classList.add('active');
      state.primaryColor = swatch.dataset.color;
      renderPreview();
    });
  });

  // Download SVG
  const btnDownloadSvg = document.getElementById('btnDownloadSvg');
  if (btnDownloadSvg) {
    btnDownloadSvg.addEventListener('click', () => {
      if (!state.generatedSvg) return;
      const blob = new Blob([state.generatedSvg], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `vietqr-${state.selectedBank ? state.selectedBank.code : 'bank'}-${state.accountNumber}-${state.template}.svg`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Đã tải xuống file vector SVG!');
    });
  }

  // Download PNG
  const btnDownloadPng = document.getElementById('btnDownloadPng');
  if (btnDownloadPng) {
    btnDownloadPng.addEventListener('click', () => {
      if (!state.generatedSvg) return;
      const img = new Image();
      const svgBlob = new Blob([state.generatedSvg], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width * 2;
        canvas.height = img.height * 2;
        const ctx = canvas.getContext('2d');
        ctx.scale(2, 2);
        ctx.drawImage(img, 0, 0);
        const a = document.createElement('a');
        a.href = canvas.toDataURL('image/png');
        a.download = `vietqr-${state.selectedBank ? state.selectedBank.code : 'bank'}-${state.accountNumber}-${state.template}.png`;
        a.click();
        URL.revokeObjectURL(url);
        showToast('Đã tải xuống ảnh PNG chất lượng cao!');
      };
      img.src = url;
    });
  }

  // Copy Payload
  const btnCopyPayload = document.getElementById('btnCopyPayload');
  if (btnCopyPayload) {
    btnCopyPayload.addEventListener('click', () => {
      if (state.rawPayload) {
        navigator.clipboard.writeText(state.rawPayload);
        showToast('Đã sao chép chuỗi mã EMVCo!');
      }
    });
  }

  // Copy QuickLink URL
  const btnCopyQuicklink = document.getElementById('btnCopyQuicklink');
  if (btnCopyQuicklink) {
    btnCopyQuicklink.addEventListener('click', () => {
      const bin = state.selectedBank ? state.selectedBank.bin : '970422';
      const url = `https://api.vietqr.io/image/${bin}-${state.accountNumber}-${state.template}.png?amount=${state.amount}&addInfo=${encodeURIComponent(state.memo)}&accountName=${encodeURIComponent(state.accountName)}`;
      navigator.clipboard.writeText(url);
      showToast('Đã sao chép link ảnh QuickLink!');
    });
  }

  // Language buttons in code generator
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.lang-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.currentLang = btn.dataset.lang;
      renderCodeSnippet();
    });
  });

  // Scanner Drag & Drop, File & Paste
  setupScannerEvents();

  // VNPay simulator
  setupVNPaySimulator();
}

// Scanner Events
function setupScannerEvents() {
  const dropzone = document.getElementById('dropzone');
  const fileInput = document.getElementById('scannerFileInput');
  if (!dropzone || !fileInput) return;

  dropzone.addEventListener('click', () => fileInput.click());

  dropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropzone.classList.add('dragover');
  });

  dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));

  dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.classList.remove('dragover');
    if (e.dataTransfer.files.length > 0) {
      processQrFile(e.dataTransfer.files[0]);
    }
  });

  fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
      processQrFile(e.target.files[0]);
    }
  });

  // Global Ctrl+V paste
  document.addEventListener('paste', (e) => {
    const items = (e.clipboardData || e.originalEvent.clipboardData).items;
    for (const item of items) {
      if (item.type.indexOf('image') !== -1) {
        const file = item.getAsFile();
        processQrFile(file);
        break;
      }
    }
  });
}

function processQrFile(file) {
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imgData.data, imgData.width, imgData.height);
      if (code) {
        handleDecodedString(code.data);
      } else {
        showToast('Không tìm thấy mã QR hợp lệ trong ảnh!');
      }
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function handleDecodedString(raw) {
  const decoded = decodeVietQrPayload(raw);
  const container = document.getElementById('decodeResultContainer');
  if (!container) return;

  container.style.display = 'block';
  document.getElementById('resValid').textContent = decoded.isValid ? 'Hợp lệ (CRC16 OK) ✅' : 'Không hợp lệ (CRC sai) ❌';
  document.getElementById('resBank').textContent = decoded.bankInfo ? `${decoded.bankInfo.shortName} (${decoded.bankInfo.code}) - BIN: ${decoded.bin}` : (decoded.bin || 'N/A');
  document.getElementById('resAccount').textContent = decoded.account || 'N/A';
  document.getElementById('resService').textContent = decoded.serviceType || 'QRIBFTTA (Chuyển khoản)';
  document.getElementById('resName').textContent = decoded.name || 'N/A';
  document.getElementById('resAmount').textContent = decoded.amount ? Number(decoded.amount).toLocaleString('vi-VN') + ' đ' : 'N/A';
  document.getElementById('resMemo').textContent = decoded.memo || 'N/A';
  document.getElementById('resRaw').textContent = raw;

  showToast('Đã quét và giải mã EMVCo thành công!');
}

// VNPay Simulator
function setupVNPaySimulator() {
  const btnGenVnp = document.getElementById('btnGenVnpayUrl');
  if (!btnGenVnp) return;

  btnGenVnp.addEventListener('click', async () => {
    const tmn = document.getElementById('vnpTmn').value.trim() || 'DEMOVNPAY';
    const secret = document.getElementById('vnpSecret').value.trim() || 'SECRETKEY1234567890';
    const amount = parseInt(document.getElementById('vnpAmount').value, 10) || 100000;
    const orderInfo = document.getElementById('vnpOrderInfo').value.trim() || 'Thanh toan don hang';
    const bankCode = document.getElementById('vnpBankCode').value;

    const date = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const createDate = `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
    const txnRef = 'DH' + Math.floor(Math.random() * 900000 + 100000);

    const params = {
      vnp_Version: '2.1.0',
      vnp_Command: 'pay',
      vnp_TmnCode: tmn,
      vnp_Amount: (amount * 100).toString(),
      vnp_CurrCode: 'VND',
      vnp_TxnRef: txnRef,
      vnp_OrderInfo: orderInfo,
      vnp_OrderType: 'other',
      vnp_Locale: 'vn',
      vnp_ReturnUrl: 'https://mysite.vn/vnpay/callback',
      vnp_IpAddr: '127.0.0.1',
      vnp_CreateDate: createDate
    };

    if (bankCode) params.vnp_BankCode = bankCode;

    const sortedKeys = Object.keys(params).sort();
    const signData = sortedKeys.map(k => `${encodeURIComponent(k)}=${encodeURIComponent(params[k])}`).join('&');
    const hash = await hmacSha512(secret, signData);

    const paymentUrl = `https://sandbox.vnpayment.vn/paymentv2/vpcpay.html?${signData}&vnp_SecureHash=${hash}`;
    const resultBox = document.getElementById('vnpayUrlResult');
    if (resultBox) {
      resultBox.value = paymentUrl;
      showToast('Đã tạo link thanh toán VNPay 2.1.0!');
    }
  });
}

// Render Preview
function renderPreview() {
  const bin = state.selectedBank ? state.selectedBank.bin : '970422';
  state.rawPayload = buildVietQrPayload(
    bin,
    state.accountNumber,
    state.amount,
    state.memo,
    state.accountName,
    state.serviceType
  );

  state.generatedSvg = generateVectorSvg(
    state.template,
    state.rawPayload,
    state.selectedBank,
    state.accountNumber,
    state.amount,
    state.memo,
    state.accountName,
    state.primaryColor
  );

  const previewBox = document.getElementById('qrPreviewContainer');
  if (previewBox) {
    previewBox.innerHTML = state.generatedSvg;
  }
}

// Render 45+ Deeplinks
function renderDeeplinks() {
  const grid = document.getElementById('deeplinkGrid');
  if (!grid || deeplinks.length === 0) return;

  grid.innerHTML = '';
  deeplinks.forEach(app => {
    const card = document.createElement('div');
    card.className = 'deeplink-card';
    card.innerHTML = `
      <img class="deeplink-logo" src="./assets/banks/${app.bankCode}.png" alt="${app.appName}" onerror="this.src='./assets/brand/vietqr.png'"/>
      <div>
        <div style="font-weight: 700; font-size: 13px;">${app.appName}</div>
        <div style="font-size: 11px; color: var(--text-muted);">${app.bankName}</div>
      </div>
    `;

    card.addEventListener('click', () => {
      const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
      const bin = state.selectedBank ? state.selectedBank.bin : '970422';
      let launchUrl = '';

      if (isIos && app.iosScheme) {
        launchUrl = `${app.iosScheme}transfer?bank=${bin}&acc=${state.accountNumber}&amount=${state.amount}`;
      } else {
        const fallback = window.location.href;
        launchUrl = `intent://${app.androidIntentHost}#Intent;scheme=${app.androidScheme};package=${app.androidPackage};S.browser_fallback_url=${encodeURIComponent(fallback)};end`;
      }

      window.location.href = launchUrl;
      showToast(`Đang chuyển hướng tới ${app.appName}...`);
    });

    grid.appendChild(card);
  });
}

// Render Code Snippet
function renderCodeSnippet() {
  const pre = document.getElementById('codeSnippetPre');
  if (!pre) return;
  pre.textContent = generateCodeSnippet(
    state.currentLang,
    state.selectedBank,
    state.accountNumber,
    state.amount,
    state.memo,
    state.accountName
  );
}
