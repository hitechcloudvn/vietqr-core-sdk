using System;
using VietQR.Core;
using Xunit;

namespace VietQR.Tests
{
    public class VietQrTests
    {
        [Fact]
        public void TestBuildAndVerify()
        {
            var qr = VietQR.Core.VietQR.Create("MB", "0352350917")
                .WithAmount(50000)
                .WithMemo("TEST DOTNET")
                .WithAccountName("NGUYEN VAN A");

            string payload = qr.Build();
            Assert.True(VietQR.Core.VietQR.Verify(payload));
            Assert.Contains("970422", payload);
            Assert.Contains("0352350917", payload);
            Assert.Contains("50000", payload);
        }

        [Fact]
        public void TestCardTransferAndDecode()
        {
            var qr = VietQR.Core.VietQR.Create("VCB", "9704360012345678")
                .WithAmount(250000)
                .WithMemo("CARD PAYMENT")
                .WithAccountName("TRAN VAN B")
                .WithServiceType(EMVCo.ServiceCard);

            string payload = qr.Build();
            Assert.True(VietQR.Core.VietQR.Verify(payload));
            Assert.Contains(EMVCo.ServiceCard, payload);

            var decoded = VietQR.Core.VietQR.Decode(payload);
            Assert.True(decoded.IsValid);
            Assert.Equal("970436", decoded.Bin);
            Assert.Equal("9704360012345678", decoded.Account);
            Assert.Equal(250000, decoded.Amount);
            Assert.Equal(EMVCo.ServiceCard, decoded.ServiceType);
            Assert.Equal("CARD PAYMENT", decoded.Memo);

            var qrpayDecoded = QRPay.Parse(payload);
            Assert.True(qrpayDecoded.IsValid);
            Assert.Equal("9704360012345678", qrpayDecoded.Account);
        }

        [Fact]
        public void TestBankCatalogAndDeeplinks()
        {
            var banks = BankCatalog.GetAllBanks();
            Assert.True(banks.Count >= 40);

            var mb = BankCatalog.FindBank("MB");
            Assert.NotNull(mb);
            Assert.Equal("970422", mb!.Bin);

            var deeplinks = Deeplink.GetAllDeeplinks();
            Assert.True(deeplinks.Count >= 40);
        }

        [Fact]
        public void TestVNPayGateway()
        {
            var gw = new VNPayGateway("DEMOVNPAY", "SECRETKEY123456", testMode: true);
            string url = gw.BuildPaymentUrl(100000, "Don hang test", "DH101", "127.0.0.1", "https://site.vn/cb", "20260408120000", "NCB");

            Assert.Contains("vnp_Amount=10000000", url);
            Assert.Contains("vnp_SecureHash=", url);
        }
    }
}
