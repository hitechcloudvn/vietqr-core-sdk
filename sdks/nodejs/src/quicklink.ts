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

export class QuickLink {
  private options: QuickLinkOptions;

  constructor(bank: string, account: string) {
    this.options = { bank, account };
  }

  public static create(bank: string, account: string): QuickLink {
    return new QuickLink(bank, account);
  }

  public setAmount(amount?: number): this {
    this.options.amount = amount;
    return this;
  }

  public setMemo(memo?: string): this {
    this.options.memo = memo;
    return this;
  }

  public setAccountName(name?: string): this {
    this.options.accountName = name;
    return this;
  }

  public setTemplate(template: string): this {
    this.options.template = template;
    return this;
  }

  public setDomain(domain: string): this {
    this.options.baseUrl = domain;
    return this;
  }

  public toUrl(): string {
    return generateQuickLink(this.options);
  }
}
