export * from './emvco';
export * from './banks';
export * from './deeplink';
export * from './quicklink';
export * from './vnpay';
export * from './integrations/express';
export * from './integrations/nextjs';

import { buildPayload, buildVNPayPayload, decodePayload, DecodedVietQr, VietQrRequest, VNPayQrRequest } from './emvco';
import { normalizeToBin } from './banks';

export class VietQR {
  public static build(req: VietQrRequest): string {
    return buildPayload(req, normalizeToBin);
  }

  public static decode(payload: string): DecodedVietQr {
    return decodePayload(payload);
  }

  public static parse(payload: string): DecodedVietQr {
    return decodePayload(payload);
  }

  public static buildVNPay(req: VNPayQrRequest): string {
    return buildVNPayPayload(req);
  }

  public static momo(accountNumber: string, amount?: number, memo?: string): string {
    return buildPayload({
      bank: '971025',
      account: accountNumber,
      amount,
      memo
    }, normalizeToBin);
  }

  public static zalopay(accountNumber: string, amount?: number, memo?: string): string {
    return buildPayload({
      bank: '970454',
      account: accountNumber,
      amount,
      memo
    }, normalizeToBin);
  }
}

export class QRPay {
  public static parse(payload: string): DecodedVietQr {
    return decodePayload(payload);
  }

  public static build(req: VietQrRequest): string {
    return buildPayload(req, normalizeToBin);
  }
}
