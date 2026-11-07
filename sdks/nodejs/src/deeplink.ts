import deeplinksData from './data/deeplinks.json';
import { normalizeToBin } from './banks';

export interface BankAppDeeplink {
  appId: string;
  appName: string;
  bankName: string;
  bankCode: string;
  bin: string;
  iosScheme?: string;
  androidIntentHost: string;
  androidScheme: string;
  androidPackage: string;
  autofill: boolean;
}

const deeplinks: BankAppDeeplink[] = deeplinksData as BankAppDeeplink[];
const byApp = new Map<string, BankAppDeeplink>();

for (const d of deeplinks) {
  byApp.set(d.appId.toLowerCase(), d);
  byApp.set(d.bankCode.toLowerCase(), d);
  byApp.set(d.bin, d);
}

export function getAllDeeplinks(): BankAppDeeplink[] {
  return [...deeplinks];
}

export function findDeeplinkApp(appId: string): BankAppDeeplink | undefined {
  return byApp.get(appId.trim().toLowerCase());
}

export function generateDeeplink(options: {
  appId: string;
  bank: string;
  account: string;
  amount?: number;
  memo?: string;
  forIos?: boolean;
}): string {
  const { appId, bank, account, amount = 0, memo, forIos = false } = options;
  const app = findDeeplinkApp(appId);
  if (!app) {
    throw new Error(`Bank app '${appId}' is not supported for deeplink`);
  }

  const bin = normalizeToBin(bank);

  if (forIos && app.iosScheme) {
    if (app.appId === 'mb') {
      return `${app.iosScheme}transfer?bank=${encodeURIComponent(bin)}&acc=${encodeURIComponent(account)}&amount=${amount}`;
    }
    if (app.appId === 'bidv') {
      return `${app.iosScheme}payment?bank=${encodeURIComponent(bin)}&acc=${encodeURIComponent(account)}&amount=${amount}`;
    }
    return app.iosScheme;
  }

  const fallback = `/qr/pay?app=${encodeURIComponent(app.appId)}&ba=${encodeURIComponent(account)}@${encodeURIComponent(bin)}&am=${amount}&tn=${encodeURIComponent(memo || '')}`;

  return `intent://${app.androidIntentHost}#Intent;scheme=${app.androidScheme};package=${app.androidPackage};S.browser_fallback_url=${encodeURIComponent(fallback)};end`;
}

export class DeeplinkGenerator {
  constructor(
    public bank: string,
    public account: string,
    public amount?: number,
    public memo?: string
  ) {}

  public getForApp(appId: string, forIos = false): string {
    return generateDeeplink({
      appId,
      bank: this.bank,
      account: this.account,
      amount: this.amount,
      memo: this.memo,
      forIos,
    });
  }

  public getAll(): Array<{ app: BankAppDeeplink; urlAndroid: string; urlIos?: string }> {
    return getAllDeeplinks().map((app) => ({
      app,
      urlAndroid: this.getForApp(app.appId, false),
      urlIos: app.iosScheme ? this.getForApp(app.appId, true) : undefined,
    }));
  }
}
