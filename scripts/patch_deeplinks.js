const fs = require('fs');

const banksJson = fs.readFileSync('data/banks.json', 'utf8');
const deeplinksJson = fs.readFileSync('data/deeplinks.json', 'utf8');
let appJs = fs.readFileSync('docs/app.js', 'utf8');

// 1. Replace datasets declaration
const oldDatasetsRegex = /\/\/ Datasets\r?\nlet banks = \[\];\r?\nlet deeplinks = \[\];/;
const newDatasets = `// Datasets (Pre-populated with full offline & file:// resilience)
let banks = ${banksJson.trim()};
let deeplinks = ${deeplinksJson.trim()};`;

if (oldDatasetsRegex.test(appJs)) {
  appJs = appJs.replace(oldDatasetsRegex, newDatasets);
  console.log('1. Preloaded banks and deeplinks datasets successfully.');
} else {
  console.error('1. Could not match old datasets declaration');
  process.exit(1);
}

// 2. Replace generateBankDeeplinkUrl
const oldGenStart = 'function generateBankDeeplinkUrl(appId, bank, account, amount, memo) {';
const oldGenEnd = '// 5. TOAST & NOTIFICATIONS';

const startIdx = appJs.indexOf(oldGenStart);
let endIdx = appJs.indexOf(oldGenEnd);
if (endIdx !== -1) {
  // Backtrack to the comment line before // 5. TOAST
  const commentLine = appJs.lastIndexOf('// -----', endIdx);
  if (commentLine !== -1) endIdx = commentLine;
}

if (startIdx === -1 || endIdx === -1) {
  console.error('2. Could not locate generateBankDeeplinkUrl slice', { startIdx, endIdx });
  process.exit(1);
}

const newDeeplinkEngine = `// Web Banking Portals Map (for Desktop users)
const webBankingUrls = {
  'vcb': 'https://vcbdigibank.vietcombank.com.vn/',
  'mb': 'https://online.mbbank.com.vn/',
  'tcb': 'https://ebank.tcb.com.vn/',
  'bidv': 'https://smartbanking.bidv.com.vn/',
  'icb': 'https://ipay.vietinbank.vn/',
  'ctg': 'https://ipay.vietinbank.vn/',
  'vpb': 'https://neo.vpbank.com.vn/',
  'acb': 'https://online.acb.com.vn/',
  'tpb': 'https://ebank.tpb.vn/',
  'stb': 'https://www.isacombank.com.vn/',
  'shb': 'https://ibanking.shb.com.vn/',
  'hdb': 'https://ebanking.hdbank.vn/',
  'vib': 'https://myvib.vib.com.vn/',
  'msb': 'https://ebank.msb.com.vn/',
  'ocb': 'https://omni.ocb.com.vn/',
  'seab': 'https://seanet.vn/',
  'vba': 'https://ibanking.agribank.com.vn/',
  'agribank': 'https://ibanking.agribank.com.vn/'
};

// Lookup Deeplink configuration by appId, bankCode, BIN or aliases
function findDeeplinkConfig(appIdOrBank) {
  if (!deeplinks || !deeplinks.length || !appIdOrBank) return null;
  
  const query = typeof appIdOrBank === 'string' 
    ? appIdOrBank.trim().toLowerCase() 
    : (appIdOrBank.code || appIdOrBank.appId || appIdOrBank.bin || '').trim().toLowerCase();

  const bin = typeof appIdOrBank === 'object' ? appIdOrBank.bin : query;

  // Direct match by appId, bankCode, or bin
  let match = deeplinks.find(d => 
    d.appId.toLowerCase() === query || 
    d.bankCode.toLowerCase() === query || 
    d.bin === bin
  );

  if (match) return match;

  // Match by shortName / bankName
  if (typeof appIdOrBank === 'object' && appIdOrBank.shortName) {
    const sName = appIdOrBank.shortName.toLowerCase();
    match = deeplinks.find(d => 
      d.appName.toLowerCase().includes(sName) || 
      (d.bankName && d.bankName.toLowerCase().includes(sName))
    );
    if (match) return match;
  }

  // Alias lookups
  const aliasMap = {
    'ctg': 'icb',
    'vietinbank': 'icb',
    'vietcombank': 'vcb',
    'techcombank': 'tcb',
    'mbbank': 'mb',
    'tpbank': 'tpb',
    'vpbank': 'vpb',
    'agribank': 'vba',
    'sacombank': 'stb',
    'seabank': 'seab',
    'lienvietpostbank': 'lio',
    'lpbank': 'lio'
  };

  const alias = aliasMap[query];
  if (alias) {
    return deeplinks.find(d => d.appId.toLowerCase() === alias || d.bankCode.toLowerCase() === alias);
  }

  return null;
}

// Generate precise mobile URI scheme or Android intent
function generateBankDeeplinkUrl(appId, bank, account, amount, memo, forIos = null) {
  const config = findDeeplinkConfig(appId) || findDeeplinkConfig(bank) || {
    appId: (typeof appId === 'string' ? appId : 'mb').toLowerCase(),
    appName: (bank && bank.shortName) || 'Ngân hàng',
    bin: (bank && bank.bin) || '970422',
    iosScheme: \`\${(typeof appId === 'string' ? appId : 'mb').toLowerCase()}://\`,
    androidScheme: (typeof appId === 'string' ? appId : 'mb').toLowerCase(),
    androidPackage: 'com.mbmobile',
    androidIntentHost: ''
  };

  const bin = (bank && bank.bin) || config.bin || '970422';
  const amt = amount || 0;
  const mem = memo || '';
  const isIos = forIos !== null ? forIos : /iPhone|iPad|iPod/i.test(navigator.userAgent);

  if (isIos) {
    if (config.appId === 'mb') {
      return \`mbbank://transfer?bank=\${bin}&acc=\${account}&amount=\${amt}&memo=\${encodeURIComponent(mem)}\`;
    }
    if (config.appId === 'bidv') {
      return \`bidv.smartbanking.partner://payment?bank=\${bin}&acc=\${account}&amount=\${amt}\`;
    }
    if (config.appId === 'momo') {
      return \`momo://?action=p2p&phone=\${account}&amount=\${amt}&comment=\${encodeURIComponent(mem)}\`;
    }
    if (config.appId === 'zalopay') {
      return 'zalopay://launch';
    }
    return config.iosScheme || (config.androidScheme ? \`\${config.androidScheme}://\` : \`\${config.appId}://\`);
  }

  // Android Intent with Play Store fallback
  const playStore = \`https://play.google.com/store/apps/details?id=\${config.androidPackage || ''}\`;
  return \`intent://\${config.androidIntentHost || ''}#Intent;scheme=\${config.androidScheme || config.appId};package=\${config.androidPackage || ''};S.browser_fallback_url=\${encodeURIComponent(playStore)};end\`;
}

// Desktop Interaction Modal for Banking DeepLinks
function openDesktopDeeplinkModal(config, bank, account, amount, memo) {
  const modal = document.getElementById('deeplinkModal');
  const target = document.getElementById('deeplinkModalTarget');
  const closeBtn = document.getElementById('btnCloseDeeplinkModal');
  if (!modal || !target) return;

  const bin = (bank && bank.bin) || config.bin || '970422';
  const amt = amount || 0;
  const mem = memo || '';
  const formattedAmt = amt > 0 ? Number(amt).toLocaleString('vi-VN') + ' VND' : 'Tùy chọn';
  const logoUrl = getBankLogoUrl(config.bankCode || (bank && bank.code) || 'MB');
  const deepUrl = generateBankDeeplinkUrl(config.appId, bank || config, account, amt, mem, true);
  const webUrl = webBankingUrls[(config.appId || '').toLowerCase()] || webBankingUrls[(config.bankCode || '').toLowerCase()];

  // Generate clean QR code thumbnail for modal
  const modalPayload = buildVietQrPayload(bin, account, amt, mem, state.accountName, state.serviceType);
  const modalSvg = generateOfficialVectorSvg('qr_only', modalPayload, bank || config, account, amt, mem, state.accountName, 'M', 'none');

  target.innerHTML = \`
    <div style="display: flex; align-items: center; gap: 14px; margin-bottom: 16px; padding-bottom: 14px; border-bottom: 1px solid var(--border);">
      <img src="\${logoUrl}" alt="\${config.appName}" style="width: 44px; height: 44px; object-fit: contain; border-radius: 8px; background: #ffffff; padding: 4px; border: 1px solid var(--border-strong);" onerror="this.src='./assets/brand/vietqr.png'"/>
      <div>
        <h3 style="font-size: 16px; font-weight: 800; color: var(--navy); margin-bottom: 2px;">Khởi Chạy Ứng Dụng \${config.appName}</h3>
        <p style="font-size: 12px; color: var(--ink-soft);">\${config.bankName || config.bankCode || ''}</p>
      </div>
    </div>

    <div style="background: var(--surface-subtle); border: 1px solid var(--border); border-radius: 8px; padding: 12px; margin-bottom: 16px; font-size: 12px; color: var(--ink-soft); line-height: 1.5;">
      💡 Bạn đang thao tác trên <strong>Máy tính (Desktop)</strong>. Ứng dụng ngân hàng được cài trên điện thoại di động. Hãy mở app <strong>\${config.appName}</strong> trên điện thoại và quét mã QR này:
    </div>

    <div style="display: flex; gap: 16px; align-items: center; margin-bottom: 18px; flex-wrap: wrap;">
      <div style="background: #ffffff; padding: 8px; border: 1px solid var(--border); border-radius: 10px; width: 140px; height: 140px; display: flex; align-items: center; justify-content: center; box-shadow: var(--shadow-sm); flex-shrink: 0;">
        <div style="width: 124px; height: 124px;">\${modalSvg}</div>
      </div>
      <div style="flex: 1; min-width: 220px; display: flex; flex-direction: column; gap: 8px; font-size: 12px;">
        <div style="display: flex; justify-content: space-between; align-items: center; background: #ffffff; border: 1px solid var(--border); border-radius: 6px; padding: 6px 10px;">
          <div>
            <span style="color: var(--ink-faint); font-size: 11px;">STK:</span>
            <strong style="color: var(--navy); margin-left: 4px; font-family: var(--font-mono);">\${account}</strong>
          </div>
          <button class="btn btn-secondary btn-sm" id="btnModalCopyAcc">Copy STK</button>
        </div>

        <div style="display: flex; justify-content: space-between; align-items: center; background: #ffffff; border: 1px solid var(--border); border-radius: 6px; padding: 6px 10px;">
          <div>
            <span style="color: var(--ink-faint); font-size: 11px;">Số tiền:</span>
            <strong style="color: var(--success); margin-left: 4px;">\${formattedAmt}</strong>
          </div>
          <button class="btn btn-secondary btn-sm" id="btnModalCopyAmt">Copy Tiền</button>
        </div>

        <div style="display: flex; justify-content: space-between; align-items: center; background: #ffffff; border: 1px solid var(--border); border-radius: 6px; padding: 6px 10px;">
          <div style="max-width: 160px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
            <span style="color: var(--ink-faint); font-size: 11px;">Nội dung:</span>
            <strong style="color: var(--navy); margin-left: 4px;">\${mem || '(Trống)'}</strong>
          </div>
          <button class="btn btn-secondary btn-sm" id="btnModalCopyMemo">Copy ND</button>
        </div>
      </div>
    </div>

    <div style="display: flex; flex-direction: column; gap: 8px;">
      <div style="display: flex; gap: 8px;">
        <button class="btn btn-primary" style="flex: 1; font-size: 12px; justify-content: center;" id="btnModalCopyScheme">
          📋 Copy DeepLink Scheme
        </button>
        \${webUrl ? \`<a href="\${webUrl}" target="_blank" rel="noopener" class="btn btn-secondary" style="flex: 1; font-size: 12px; justify-content: center; text-decoration: none;">🌐 Mở Web Banking</a>\` : ''}
      </div>

      <div style="display: flex; gap: 8px;">
        \${config.appStoreId ? \`<a href="https://apps.apple.com/app/\${config.appStoreId}" target="_blank" rel="noopener" class="btn btn-secondary btn-sm" style="flex: 1; justify-content: center; text-decoration: none; font-size: 11px;">🍎 App Store (iOS)</a>\` : ''}
        \${config.androidPackage ? \`<a href="https://play.google.com/store/apps/details?id=\${config.androidPackage}" target="_blank" rel="noopener" class="btn btn-secondary btn-sm" style="flex: 1; justify-content: center; text-decoration: none; font-size: 11px;">🤖 Google Play (Android)</a>\` : ''}
      </div>
    </div>
  \`;

  document.getElementById('btnModalCopyAcc').onclick = () => {
    navigator.clipboard.writeText(String(account));
    showToast(\`✅ Đã copy STK: \${account}\`);
  };
  document.getElementById('btnModalCopyAmt').onclick = () => {
    navigator.clipboard.writeText(String(amt));
    showToast(\`✅ Đã copy số tiền: \${amt}\`);
  };
  document.getElementById('btnModalCopyMemo').onclick = () => {
    navigator.clipboard.writeText(String(mem));
    showToast(\`✅ Đã copy nội dung: \${mem}\`);
  };
  document.getElementById('btnModalCopyScheme').onclick = () => {
    navigator.clipboard.writeText(deepUrl);
    showToast(\`✅ Đã copy DeepLink: \${deepUrl}\`);
  };

  modal.classList.add('show');
  const closeModal = () => modal.classList.remove('show');
  if (closeBtn) closeBtn.onclick = closeModal;
  modal.onclick = (e) => {
    if (e.target === modal) closeModal();
  };
}

// Master DeepLink Launcher
function launchBankApp(appId, bank, account, amount, memo) {
  const config = findDeeplinkConfig(appId) || findDeeplinkConfig(bank) || {
    appId: typeof appId === 'string' ? appId : 'mb',
    appName: (bank && bank.shortName) || 'Ngân hàng',
    bankCode: (bank && bank.code) || 'MB',
    bin: (bank && bank.bin) || '970422',
    iosScheme: 'mbbank://',
    androidScheme: 'mbbank',
    androidPackage: 'com.mbmobile'
  };

  const bin = (bank && bank.bin) || config.bin || '970422';
  const amt = amount || 0;
  const mem = memo || '';
  const isIos = /iPhone|iPad|iPod/i.test(navigator.userAgent);
  const isAndroid = /Android/i.test(navigator.userAgent);
  const isMobile = isIos || isAndroid;

  // Auto copy account number to clipboard
  if (account) {
    try {
      navigator.clipboard.writeText(String(account));
    } catch (e) {}
  }

  // 1. Mobile devices (iOS & Android)
  if (isMobile) {
    const deepUrl = generateBankDeeplinkUrl(config.appId, bank || config, account, amt, mem, isIos);
    showToast(\`🚀 Đang mở App \${config.appName}... (Đã copy STK: \${account})\`);

    const start = Date.now();
    window.location.href = deepUrl;

    // Fallback if app not installed on iOS
    if (isIos && config.appStoreId) {
      setTimeout(() => {
        if (Date.now() - start < 2200) {
          if (confirm(\`Ứng dụng \${config.appName} chưa được mở. Bạn có muốn tải từ App Store không?\`)) {
            window.location.href = \`https://apps.apple.com/app/\${config.appStoreId}\`;
          }
        }
      }, 1500);
    }
    return;
  }

  // 2. Desktop (PC / Laptop / Mac)
  openDesktopDeeplinkModal(config, bank || config, account, amt, mem);
}`;

appJs = appJs.substring(0, startIdx) + newDeeplinkEngine + appJs.substring(endIdx);
console.log('2. Replaced generateBankDeeplinkUrl with new engine successfully.');

// 3. Replace setupQuickDeeplinks
const oldSetupQuickStart = 'function setupQuickDeeplinks() {';
const oldSetupQuickEnd = 'function updateFeaturedDeeplink() {';

const quickStartIdx = appJs.indexOf(oldSetupQuickStart);
const quickEndIdx = appJs.indexOf(oldSetupQuickEnd);

if (quickStartIdx === -1 || quickEndIdx === -1) {
  console.error('3. Could not locate setupQuickDeeplinks slice', { quickStartIdx, quickEndIdx });
  process.exit(1);
}

const newSetupQuick = `function setupQuickDeeplinks() {
  const grid = document.getElementById('quickDeeplinkGrid');
  const featuredBtn = document.getElementById('btnFeaturedDeeplink');
  const copyBtn = document.getElementById('btnCopyActiveDeeplink');

  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      const b = state.selectedBank ? state.selectedBank.code.toLowerCase() : 'mb';
      const isIos = /iPhone|iPad|iPod/i.test(navigator.userAgent);
      const link = generateBankDeeplinkUrl(b, state.selectedBank, state.accountNumber, state.amount, state.memo, isIos);
      navigator.clipboard.writeText(link);
      showToast(\`✅ Đã sao chép DeepLink: \${link}\`);
    });
  }

  if (featuredBtn) {
    featuredBtn.addEventListener('click', () => {
      const b = state.selectedBank ? state.selectedBank.code.toLowerCase() : 'mb';
      launchBankApp(b, state.selectedBank, state.accountNumber, state.amount, state.memo);
    });
  }

  if (grid) {
    const topApps = [
      { id: 'vcb', name: 'VCB Digibank', logo: './assets/banks/vcb.png' },
      { id: 'mb', name: 'MB Bank', logo: './assets/banks/mb.png' },
      { id: 'tcb', name: 'Techcombank', logo: './assets/banks/tcb.png' },
      { id: 'bidv', name: 'BIDV Smart', logo: './assets/banks/bidv.png' },
      { id: 'icb', name: 'VietinBank', logo: './assets/banks/icb.png' },
      { id: 'vpb', name: 'VPBank NEO', logo: './assets/banks/vpb.png' },
      { id: 'momo', name: 'Ví MoMo', logo: './assets/banks/momo.png' },
      { id: 'zalopay', name: 'ZaloPay', logo: './assets/banks/zalopay.png' }
    ];

    grid.innerHTML = '';
    topApps.forEach(app => {
      const btn = document.createElement('a');
      btn.className = 'btn-deeplink-app';
      btn.innerHTML = \`
        <img src="\${app.logo}" alt="\${app.name}" onerror="this.src='./assets/brand/vietqr.png'"/>
        <span>\${app.name}</span>
      \`;
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        launchBankApp(app.id, state.selectedBank, state.accountNumber, state.amount, state.memo);
      });
      grid.appendChild(btn);
    });
  }
}

`;

appJs = appJs.substring(0, quickStartIdx) + newSetupQuick + appJs.substring(quickEndIdx);
console.log('3. Replaced setupQuickDeeplinks successfully.');

// 4. Replace setupDeeplinksPane
const oldPaneStart = 'function setupDeeplinksPane() {';
const oldPaneEnd = 'function updateQuicklinkDisplay() {';

const paneStartIdx = appJs.indexOf(oldPaneStart);
const paneEndIdx = appJs.indexOf(oldPaneEnd);

if (paneStartIdx === -1 || paneEndIdx === -1) {
  console.error('4. Could not locate setupDeeplinksPane slice', { paneStartIdx, paneEndIdx });
  process.exit(1);
}

const newSetupPane = `function setupDeeplinksPane() {
  const grid = document.getElementById('deeplinkGrid');
  if (!grid || !deeplinks || !deeplinks.length) return;

  grid.innerHTML = '';
  deeplinks.forEach(dl => {
    const card = document.createElement('div');
    card.className = 'tool-card';
    card.style.display = 'flex';
    card.style.flexDirection = 'column';
    card.style.justifyContent = 'space-between';
    card.style.padding = '14px';

    const logoUrl = getBankLogoUrl(dl.bankCode);
    const hasAutofill = dl.autofill;
    const hasVietQR = dl.supportVietQR;

    card.innerHTML = \`
      <div>
        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 8px;">
          <img src="\${logoUrl}" alt="\${dl.appName}" style="width: 38px; height: 38px; border-radius: 8px; object-fit: contain; background: #ffffff; padding: 3px; border: 1px solid var(--border-subtle);" onerror="this.src='./assets/brand/vietqr.png'"/>
          <div style="flex: 1; min-width: 0;">
            <div style="font-weight: 700; font-size: 0.9rem; color: var(--text-heading); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">\${dl.appName}</div>
            <div style="font-size: 0.72rem; color: var(--text-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">\${dl.bankName || dl.bankCode}</div>
          </div>
        </div>
        <div style="display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 12px;">
          \${hasVietQR ? '<span class="status-badge live" style="font-size: 0.65rem;">VietQR</span>' : ''}
          \${hasAutofill ? '<span class="status-badge" style="font-size: 0.65rem; background: var(--info-soft); color: var(--info); border-color: rgba(23,92,211,0.25);">Autofill</span>' : ''}
          <span style="font-size: 0.65rem; color: var(--text-muted); font-family: var(--font-mono);">\${dl.bin || dl.bankCode}</span>
        </div>
      </div>
      <div style="display: flex; gap: 8px;">
        <button class="btn btn-secondary btn-sm" style="flex: 1; font-size: 0.75rem; justify-content: center;" title="Sao chép URI Scheme">
          📋 Copy Scheme
        </button>
        <button class="btn btn-primary btn-sm" style="flex: 1; font-size: 0.75rem; justify-content: center;" title="Mở ứng dụng ngay">
          🚀 Mở App
        </button>
      </div>
    \`;

    const copyBtn = card.querySelectorAll('button')[0];
    const openBtn = card.querySelectorAll('button')[1];

    copyBtn.addEventListener('click', () => {
      const isIos = /iPhone|iPad|iPod/i.test(navigator.userAgent);
      const scheme = generateBankDeeplinkUrl(dl.appId, dl, state.accountNumber, state.amount, state.memo, isIos);
      navigator.clipboard.writeText(scheme);
      showToast(\`✅ Đã copy Scheme: \${scheme}\`);
    });

    openBtn.addEventListener('click', () => {
      launchBankApp(dl.appId, dl, state.accountNumber, state.amount, state.memo);
    });

    grid.appendChild(card);
  });
}

`;

appJs = appJs.substring(0, paneStartIdx) + newSetupPane + appJs.substring(paneEndIdx);
console.log('4. Replaced setupDeeplinksPane successfully.');

fs.writeFileSync('docs/app.js', appJs, 'utf8');
console.log('Finished updating docs/app.js successfully! Total size:', appJs.length);
