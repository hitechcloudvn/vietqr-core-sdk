import banksData from './data/banks.json';

export interface BankInfo {
  id?: number;
  name: string;
  code: string;
  bin: string;
  shortName: string;
  logo?: string;
  transferSupported?: number;
  lookupSupported?: number | null;
  swiftCode?: string | null;
}

const banks: BankInfo[] = banksData as BankInfo[];
const byBin = new Map<string, BankInfo>();
const byCode = new Map<string, BankInfo>();

for (const b of banks) {
  byBin.set(b.bin.toLowerCase(), b);
  byCode.set(b.code.toLowerCase(), b);
  byCode.set(b.shortName.toLowerCase(), b);
}

export function getAllBanks(): BankInfo[] {
  return [...banks];
}

export function findBank(codeOrBin: string): BankInfo | undefined {
  const clean = codeOrBin.trim().toLowerCase();
  return byBin.get(clean) || byCode.get(clean);
}

export function normalizeToBin(codeOrBin: string): string {
  const b = findBank(codeOrBin);
  return b ? b.bin : codeOrBin.trim();
}

export class BankCatalog {
  public static all(): BankInfo[] {
    return getAllBanks();
  }

  public static find(identifier: string): BankInfo | undefined {
    return findBank(identifier);
  }

  public static normalizeToBin(identifier: string): string {
    return normalizeToBin(identifier);
  }
}
