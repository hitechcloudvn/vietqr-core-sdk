import { normalizeToBin } from './banks';

export interface QuickLinkOptions {
  baseUrl?: string; // Configured self-hosted domain or gateway url (e.g. "https://qr.mydomain.vn"). Defaults to relative "/image"
  bank: string;
  account: string;
  template?: string; // e.g. "compact2", "qr_only"
  amount?: number;
  memo?: string;
  accountName?: string;
}

export function generateQuickLink(options: QuickLinkOptions): string {
  const {
    baseUrl = '/image',
    bank,
    account,
    template = 'compact2',
    amount = 0,
    memo,
    accountName,
  } = options;

  const base = baseUrl.replace(/\/+$/, '');
  const bin = normalizeToBin(bank);

  let url = `${base}/${bin}-${account}-${template}.png`;
  const params: string[] = [];

  if (amount > 0) {
    params.push(`amount=${Math.floor(amount)}`);
  }
  if (memo && memo.trim()) {
    params.push(`addInfo=${encodeURIComponent(memo.trim())}`);
  }
  if (accountName && accountName.trim()) {
    params.push(`accountName=${encodeURIComponent(accountName.trim())}`);
  }

  if (params.length > 0) {
    url += '?' + params.join('&');
  }

  return url;
}
