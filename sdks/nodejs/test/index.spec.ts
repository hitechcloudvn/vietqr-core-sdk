import { test } from 'node:test';
import * as assert from 'node:assert';
import * as crypto from 'node:crypto';
import { VietQR, QuickLink, VNPayGateway, verifyCRC } from '../src/index';

test('VietQR payload generation & CRC verification', () => {
  const payload = VietQR.build({
    bank: 'MB',
    account: '123456789',
    amount: 100000,
    memo: 'UNG HO DU AN',
    accountName: 'NGUYEN VAN A',
  });

  assert.ok(payload.startsWith('00020101021238530010A0000007270123000697042201091234567890208QRIBFTTA'));
  assert.ok(payload.includes('5406100000'));
  assert.ok(payload.includes('5802VN'));
  assert.ok(payload.includes('5912NGUYEN VAN A'));
  assert.ok(payload.includes('62160812UNG HO DU AN'));
  assert.strictEqual(verifyCRC(payload), true);
});

test('QuickLink SVG & PNG vector engine URL generation', () => {
  const ql = QuickLink.create('MB', '123456789')
    .setAmount(50000)
    .setMemo('DH123')
    .setTemplate('compact2');

  const svgUrl = ql.toSvgUrl();
  assert.ok(svgUrl.includes('970422-123456789-compact2.svg'));
  assert.ok(svgUrl.includes('amount=50000'));
  assert.ok(svgUrl.includes('addInfo=DH123'));

  const pngUrl = ql.toPngUrl();
  assert.ok(pngUrl.includes('970422-123456789-compact2.png'));
});

test('VNPay v2.1.0 payment URL builder & HMAC-SHA512 verification', () => {
  const gateway = new VNPayGateway({
    tmnCode: 'DEMOVNPAY',
    secureSecret: 'SECRETKEY1234567890ABCDEF',
    testMode: true,
  });

  const paymentUrl = gateway.buildPaymentUrl({
    amount: 100000,
    orderInfo: 'Thanh toan don hang DH001',
    txnRef: 'DH001',
    ipAddr: '127.0.0.1',
    returnUrl: 'https://mysite.vn/vnpay/callback',
    bankCode: 'NCB',
    createDate: '20260408120000',
  });

  assert.ok(paymentUrl.startsWith('https://sandbox.vnpayment.vn/paymentv2/vpcpay.html?'));
  assert.ok(paymentUrl.includes('vnp_Amount=10000000'));
  assert.ok(paymentUrl.includes('vnp_BankCode=NCB'));
  assert.ok(paymentUrl.includes('vnp_SecureHash='));

  // Test valid VNPay return verification
  const ipnParams: Record<string, string> = {
    vnp_Amount: '10000000',
    vnp_BankCode: 'NCB',
    vnp_BankTranNo: 'VNP1432123',
    vnp_CardType: 'ATM',
    vnp_OrderInfo: 'Thanh toan don hang DH001',
    vnp_PayDate: '20260408120500',
    vnp_ResponseCode: '00',
    vnp_TmnCode: 'DEMOVNPAY',
    vnp_TransactionNo: '1432123',
    vnp_TransactionStatus: '00',
    vnp_TxnRef: 'DH001',
  };

  const sortedKeys = Object.keys(ipnParams).sort();
  const signData = sortedKeys
    .map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(ipnParams[k])}`)
    .join('&');
  ipnParams.vnp_SecureHash = crypto
    .createHmac('sha512', 'SECRETKEY1234567890ABCDEF')
    .update(Buffer.from(signData, 'utf-8'))
    .digest('hex');

  const ipnResult = gateway.verifyReturnUrl(ipnParams);
  assert.strictEqual(ipnResult.isSuccess, true);
  assert.strictEqual(ipnResult.amount, 100000);
  assert.strictEqual(ipnResult.bankCode, 'NCB');
  assert.strictEqual(ipnResult.transactionNo, '1432123');
});

test('VietQR Card Transfer (QRIBFTTC) & Decode Engine', () => {
  const cardPayload = VietQR.build({
    bank: 'VCB',
    account: '9704360012345678',
    amount: 250000,
    memo: 'CARD PAYMENT',
    accountName: 'TRAN VAN B',
    serviceType: ('QRIBFTTC' as any),
  });

  assert.ok(cardPayload.includes('0208QRIBFTTC'));
  assert.strictEqual(verifyCRC(cardPayload), true);

  const decoded = VietQR.decode(cardPayload);
  assert.strictEqual(decoded.isValid, true);
  assert.strictEqual(decoded.bin, '970436');
  assert.strictEqual(decoded.account, '9704360012345678');
  assert.strictEqual(decoded.amount, 250000);
  assert.strictEqual(decoded.memo, 'CARD PAYMENT');
  assert.strictEqual(decoded.accountName, 'TRAN VAN B');
  assert.strictEqual(decoded.serviceType, 'QRIBFTTC');
});
