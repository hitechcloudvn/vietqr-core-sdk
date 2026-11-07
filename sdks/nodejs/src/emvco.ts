export enum ServiceType {
  ACCOUNT = 'QRIBFTTA',
  CARD = 'QRIBFTTC',
}

export interface VietQrRequest {
  bank: string; // BIN or code (e.g. "970422" or "MB")
  account: string;
  amount?: number;
  memo?: string;
  accountName?: string;
  serviceType?: ServiceType;
}

const CRC_TABLE: number[] = (() => {
  const table: number[] = [];
  for (let n = 0; n < 256; n++) {
    let c = n << 8;
    for (let i = 0; i < 8; i++) {
      c = (c & 0x8000) ? ((c << 1) ^ 0x1021) : (c << 1);
    }
    table.push(c & 0xffff);
  }
  return table;
})();

export function crc16(data: string): string {
  let crc = 0xffff;
  for (let i = 0; i < data.length; i++) {
    const code = data.charCodeAt(i);
    crc = ((crc << 8) ^ CRC_TABLE[((crc >> 8) ^ code) & 0xff]) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

export function stripVietnameseAccents(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, (m) => (m === 'đ' ? 'd' : 'D'));
}

export function sanitizeMemo(memo: string, maxLen = 50): string {
  const clean = stripVietnameseAccents(memo)
    .replace(/[^a-zA-Z0-9 _-]/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
  return clean.slice(0, Math.min(maxLen, 50));
}

export function sanitizeName(name: string): string {
  const clean = stripVietnameseAccents(name)
    .toUpperCase()
    .replace(/[^A-Z0-9 ]/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
  return clean.slice(0, 25);
}

export function tlv(tag: string, value: string): string {
  return tag + String(value.length).padStart(2, '0') + value;
}

export function buildPayload(req: VietQrRequest, resolveBin: (code: string) => string): string {
  const bin = resolveBin(req.bank);
  if (!bin || bin.length !== 6) {
    throw new Error(`Invalid Bank BIN or Code: '${req.bank}'`);
  }

  const cleanAcc = req.account.replace(/[^a-zA-Z0-9]/g, '');
  if (!cleanAcc) {
    throw new Error('Account number cannot be empty');
  }

  const service = req.serviceType || ServiceType.ACCOUNT;
  const subAcc = tlv('00', bin) + tlv('01', cleanAcc);
  const tag38 = tlv('00', 'A000000727') + tlv('01', subAcc) + tlv('02', service);

  let payload = '';
  payload += tlv('00', '01'); // Version
  payload += tlv('01', req.amount && req.amount > 0 ? '12' : '11');
  payload += tlv('38', tag38);
  payload += tlv('53', '704');

  if (req.amount && req.amount > 0) {
    payload += tlv('54', Math.floor(req.amount).toString());
  }

  payload += tlv('58', 'VN');

  if (req.accountName) {
    const cleanName = sanitizeName(req.accountName);
    if (cleanName) payload += tlv('59', cleanName);
  }

  if (req.memo) {
    const cleanMemo = sanitizeMemo(req.memo);
    if (cleanMemo) payload += tlv('62', tlv('08', cleanMemo));
  }

  payload += '6304';
  const checksum = crc16(payload);
  return payload + checksum;
}

export function verifyCRC(payload: string): boolean {
  const trimmed = payload.trim();
  if (trimmed.length < 8) return false;
  const data = trimmed.slice(0, -4);
  const expected = crc16(data);
  return trimmed.slice(-4).toUpperCase() === expected;
}

export const VNPAY_AID = 'A000000775';

export interface VNPayQrRequest {
  merchantId: string;
  merchantName: string;
  store?: string;
  terminal?: string;
  amount?: number;
  billNumber?: string;
  mobileNumber?: string;
  loyaltyNumber?: string;
  reference?: string;
  customerLabel?: string;
  purpose?: string;
}

export function buildVNPayPayload(req: VNPayQrRequest): string {
  let payload = '';
  payload += tlv('00', '01');
  payload += tlv('01', req.amount && req.amount > 0 ? '12' : '11');

  const provider = tlv('00', VNPAY_AID) + tlv('01', req.merchantId);
  payload += tlv('26', provider);

  payload += tlv('53', '704');
  if (req.amount && req.amount > 0) {
    payload += tlv('54', Math.floor(req.amount).toString());
  }
  payload += tlv('58', 'VN');

  if (req.merchantName) {
    const cleanName = sanitizeName(req.merchantName);
    if (cleanName) payload += tlv('59', cleanName);
  }

  let addData = '';
  if (req.billNumber) addData += tlv('01', req.billNumber);
  if (req.mobileNumber) addData += tlv('02', req.mobileNumber);
  if (req.store) addData += tlv('03', stripVietnameseAccents(req.store));
  if (req.loyaltyNumber) addData += tlv('04', req.loyaltyNumber);
  if (req.reference) addData += tlv('05', req.reference);
  if (req.customerLabel) addData += tlv('06', req.customerLabel);
  if (req.terminal) addData += tlv('07', req.terminal);
  if (req.purpose) addData += tlv('08', sanitizeMemo(req.purpose));

  if (addData) {
    payload += tlv('62', addData);
  }

  payload += '6304';
  const checksum = crc16(payload);
  return payload + checksum;
}

export interface DecodedVietQr {
  isValid: boolean;
  version?: string;
  initMethod?: string;
  bin?: string;
  account?: string;
  amount?: number;
  memo?: string;
  accountName?: string;
  serviceType?: ServiceType | string;
  currency?: string;
  country?: string;
  merchantName?: string;
  merchantCity?: string;
  terminal?: string;
  reference?: string;
  billNumber?: string;
  mobileNumber?: string;
  store?: string;
  rawCrc?: string;
  expectedCrc?: string;
  providerGuid?: string;
  providerMerchantId?: string;
}

export function parseTLV(raw: string): Array<{ tag: string; length: number; value: string }> {
  const result: Array<{ tag: string; length: number; value: string }> = [];
  let idx = 0;
  while (idx + 4 <= raw.length) {
    const tag = raw.substring(idx, idx + 2);
    const len = parseInt(raw.substring(idx + 2, idx + 4), 10);
    if (isNaN(len)) break;
    const start = idx + 4;
    const end = start + len;
    if (end > raw.length) break;
    const value = raw.substring(start, end);
    result.push({ tag, length: len, value });
    idx = end;
  }
  return result;
}

export function decodePayload(payload: string): DecodedVietQr {
  const trimmed = payload.trim();
  if (trimmed.length < 8) {
    return { isValid: false };
  }
  const dataLen = trimmed.length - 4;
  const dataPart = trimmed.substring(0, dataLen);
  const rawCrc = trimmed.substring(dataLen);
  const expectedCrc = crc16(dataPart);
  const isValid = rawCrc.toUpperCase() === expectedCrc.toUpperCase();

  const decoded: DecodedVietQr = {
    isValid,
    rawCrc,
    expectedCrc,
  };

  const rootTlvs = parseTLV(dataPart);
  for (const item of rootTlvs) {
    switch (item.tag) {
      case '00':
        decoded.version = item.value;
        break;
      case '01':
        decoded.initMethod = item.value;
        break;
      case '26':
      case '38': {
        const subTlvs = parseTLV(item.value);
        for (const sub of subTlvs) {
          if (sub.tag === '00') {
            decoded.providerGuid = sub.value;
          } else if (sub.tag === '01') {
            if (decoded.providerGuid === 'A000000727' || item.tag === '38') {
              const accTlvs = parseTLV(sub.value);
              for (const accItem of accTlvs) {
                if (accItem.tag === '00') decoded.bin = accItem.value;
                if (accItem.tag === '01') decoded.account = accItem.value;
              }
            } else {
              decoded.providerMerchantId = sub.value;
            }
          } else if (sub.tag === '02') {
            decoded.serviceType = sub.value;
          }
        }
        break;
      }
      case '53':
        decoded.currency = item.value;
        break;
      case '54': {
        const amt = parseFloat(item.value);
        if (!isNaN(amt)) decoded.amount = amt;
        break;
      }
      case '58':
        decoded.country = item.value;
        break;
      case '59':
        decoded.accountName = item.value;
        decoded.merchantName = item.value;
        break;
      case '60':
        decoded.merchantCity = item.value;
        break;
      case '62': {
        const addTlvs = parseTLV(item.value);
        for (const add of addTlvs) {
          switch (add.tag) {
            case '01':
              decoded.billNumber = add.value;
              break;
            case '02':
              decoded.mobileNumber = add.value;
              break;
            case '03':
              decoded.store = add.value;
              break;
            case '05':
              decoded.reference = add.value;
              break;
            case '07':
              decoded.terminal = add.value;
              break;
            case '08':
              decoded.memo = add.value;
              break;
          }
        }
        break;
      }
    }
  }

  return decoded;
}
