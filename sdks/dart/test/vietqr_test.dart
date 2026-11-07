import 'package:test/test.dart';
import '../lib/vietqr.dart';

void main() {
  test('VietQR generate and CRC verify', () {
    final qr = VietQR('970436', '1234567890')
        .setAmount(100000)
        .setMemo('Don hang 100')
        .setAccountName('NGUYEN VAN A')
        .build();

    expect(EMVCo.verifyCrc(qr), isTrue);
    expect(qr.contains('970436'), isTrue);
    expect(qr.contains('1234567890'), isTrue);
    expect(qr.contains('100000'), isTrue);
  });

  test('VNPay-QR generate and CRC verify', () {
    final vnpay = VNPayQR(
      merchantId: '0108799042',
      merchantName: 'MYPHAMHER',
      store: 'MY PHAM HER',
      terminal: 'MPHER01',
    ).build();

    expect(EMVCo.verifyCrc(vnpay), isTrue);
    expect(vnpay.contains('A000000775'), isTrue);
  });

  test('QuickLink image link generation', () {
    final link = QuickLink('970436', '1234567890')
        .setDomain('qr.yourdomain.com')
        .setAmount(100000)
        .setTemplate('compact2')
        .build();

    expect(link.startsWith('https://qr.yourdomain.com/image/970436-1234567890-compact2.png'), isTrue);
  });
}
