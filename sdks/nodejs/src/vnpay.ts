import * as crypto from 'crypto';

export interface VNPayConfig {
  tmnCode: string;
  secureSecret: string;
  vnpayHost?: string;
  testMode?: boolean;
}

export interface BuildPaymentUrlParams {
  amount: number;
  orderInfo: string;
  txnRef: string;
  ipAddr: string;
  returnUrl: string;
  bankCode?: string;
  orderType?: string;
  locale?: 'vn' | 'en';
  createDate?: string;
  expireDate?: string;
}

export interface VerifyIpnResult {
  isSuccess: boolean;
  message: string;
  amount?: number;
  orderInfo?: string;
  txnRef?: string;
  responseCode?: string;
  transactionNo?: string;
  bankCode?: string;
  cardType?: string;
  payDate?: string;
}

export const VNPAY_BANK_CODES: Record<string, string> = {
  VNPAYQR: 'VNPAYQR',
  VNBANK: 'VNBANK',
  INTCARD: 'INTCARD',
  VIETCOMBANK: 'VCB',
  VIETINBANK: 'CTG',
  BIDV: 'BIDV',
  AGRIBANK: 'VBA',
  TECHCOMBANK: 'TCB',
  MBBANK: 'MB',
  ACB: 'ACB',
  VPBANK: 'VPB',
  SACOMBANK: 'STB',
  HDBANK: 'HDB',
  TPBANK: 'TPB',
  SHB: 'SHB',
  VIB: 'VIB',
  MSB: 'MSB',
  SCB: 'SCB',
  OCB: 'OCB',
  EXIMBANK: 'EIB',
  SEABANK: 'SEAB',
  NAMABANK: 'NAB',
  NCB: 'NCB',
  ABBANK: 'ABB',
  BVB: 'BVB',
  VIETABANK: 'VAB',
  SAIGONBANK: 'SGB',
  PVCOMBANK: 'PVCOMBANK',
  BACABANK: 'BAB',
  KIENLONGBANK: 'KLB',
  LPBANK: 'LPB',
};

export class VNPayGateway {
  private tmnCode: string;
  private secureSecret: string;
  private baseUrl: string;

  constructor(config: VNPayConfig) {
    this.tmnCode = config.tmnCode;
    this.secureSecret = config.secureSecret;
    this.baseUrl = config.vnpayHost || (config.testMode !== false
      ? 'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html'
      : 'https://pay.vnpayment.vn/vpcpay.html');
  }

  public buildPaymentUrl(params: BuildPaymentUrlParams): string {
    const date = params.createDate || this.formatDate(new Date());
    const vnpParams: Record<string, string> = {
      vnp_Version: '2.1.0',
      vnp_Command: 'pay',
      vnp_TmnCode: this.tmnCode,
      vnp_Locale: params.locale || 'vn',
      vnp_CurrCode: 'VND',
      vnp_TxnRef: params.txnRef,
      vnp_OrderInfo: params.orderInfo,
      vnp_OrderType: params.orderType || 'other',
      vnp_Amount: String(Math.floor(params.amount * 100)),
      vnp_ReturnUrl: params.returnUrl,
      vnp_IpAddr: params.ipAddr,
      vnp_CreateDate: date,
    };

    if (params.bankCode) {
      vnpParams.vnp_BankCode = params.bankCode;
    }
    if (params.expireDate) {
      vnpParams.vnp_ExpireDate = params.expireDate;
    }

    const sortedKeys = Object.keys(vnpParams).sort();
    const signDataParts: string[] = [];
    const queryParts: string[] = [];

    for (const key of sortedKeys) {
      const val = vnpParams[key];
      if (val !== undefined && val !== null && val !== '') {
        const encodedKey = encodeURIComponent(key);
        const encodedVal = encodeURIComponent(val);
        signDataParts.push(`${encodedKey}=${encodedVal}`);
        queryParts.push(`${encodedKey}=${encodedVal}`);
      }
    }

    const signData = signDataParts.join('&');
    const hmac = crypto.createHmac('sha512', this.secureSecret);
    const signed = hmac.update(Buffer.from(signData, 'utf-8')).digest('hex');

    return `${this.baseUrl}?${queryParts.join('&')}&vnp_SecureHash=${signed}`;
  }

  public verifyReturnUrl(query: Record<string, string | string[] | undefined>): VerifyIpnResult {
    const rawHash = Array.isArray(query.vnp_SecureHash) ? query.vnp_SecureHash[0] : query.vnp_SecureHash;
    if (!rawHash) {
      return { isSuccess: false, message: 'Missing vnp_SecureHash' };
    }

    const cleanParams: Record<string, string> = {};
    for (const [key, val] of Object.entries(query)) {
      if (val !== undefined && key.startsWith('vnp_') && key !== 'vnp_SecureHash' && key !== 'vnp_SecureHashType') {
        cleanParams[key] = Array.isArray(val) ? val[0] : String(val);
      }
    }

    const sortedKeys = Object.keys(cleanParams).sort();
    const signData = sortedKeys
      .map(k => `${encodeURIComponent(k)}=${encodeURIComponent(cleanParams[k])}`)
      .join('&');

    const hmac = crypto.createHmac('sha512', this.secureSecret);
    const expected = hmac.update(Buffer.from(signData, 'utf-8')).digest('hex');

    const isMatch = rawHash.toLowerCase() === expected.toLowerCase();
    const responseCode = cleanParams.vnp_ResponseCode;
    const isSuccess = isMatch && responseCode === '00';

    return {
      isSuccess,
      message: !isMatch ? 'Invalid checksum signature' : (responseCode === '00' ? 'Success' : `Transaction failed with code ${responseCode}`),
      amount: cleanParams.vnp_Amount ? parseInt(cleanParams.vnp_Amount, 10) / 100 : undefined,
      orderInfo: cleanParams.vnp_OrderInfo,
      txnRef: cleanParams.vnp_TxnRef,
      responseCode,
      transactionNo: cleanParams.vnp_TransactionNo,
      bankCode: cleanParams.vnp_BankCode,
      cardType: cleanParams.vnp_CardType,
      payDate: cleanParams.vnp_PayDate,
    };
  }

  private formatDate(d: Date): string {
    const pad = (n: number) => String(n).padStart(2, '0');
    const yyyy = d.getFullYear();
    const MM = pad(d.getMonth() + 1);
    const dd = pad(d.getDate());
    const HH = pad(d.getHours());
    const mm = pad(d.getMinutes());
    const ss = pad(d.getSeconds());
    return `${yyyy}${MM}${dd}${HH}${mm}${ss}`;
  }
}
