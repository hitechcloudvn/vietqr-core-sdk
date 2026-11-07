namespace VietQR.Core
{
    public class VietQR
    {
        private readonly string _bank;
        private readonly string _account;
        private long _amount;
        private string? _memo;
        private string? _accountName;
        private string _serviceType = EMVCo.ServiceAccount;

        public VietQR(string bankBinOrCode, string account)
        {
            _bank = bankBinOrCode;
            _account = account;
        }

        public static VietQR Create(string bankBinOrCode, string account) =>
            new(bankBinOrCode, account);

        public VietQR WithAmount(long amount)
        {
            _amount = amount;
            return this;
        }

        public VietQR WithMemo(string memo)
        {
            _memo = memo;
            return this;
        }

        public VietQR WithAccountName(string accountName)
        {
            _accountName = accountName;
            return this;
        }

        public VietQR WithServiceType(string serviceType)
        {
            _serviceType = serviceType;
            return this;
        }

        public string Build()
        {
            string bin = BankCatalog.NormalizeToBin(_bank);
            return EMVCo.Build(bin, _account, _amount, _memo, _accountName, _serviceType);
        }

        public string ToQuickLink(string template = "compact2", string baseUrl = "/image", string format = "png") =>
            QuickLink.Generate(_bank, _account, _amount, _memo, _accountName, template, baseUrl, format);

        public string ToSvgUrl(string template = "compact2", string baseUrl = "/image") =>
            QuickLink.Generate(_bank, _account, _amount, _memo, _accountName, template, baseUrl, "svg");

        public string ToPngUrl(string template = "compact2", string baseUrl = "/image") =>
            QuickLink.Generate(_bank, _account, _amount, _memo, _accountName, template, baseUrl, "png");

        public string ToDeeplink(string appId, bool forIos = false) =>
            Deeplink.Generate(appId, _bank, _account, _amount, _memo, forIos);

        public static bool Verify(string payload) => EMVCo.VerifyCrc(payload);

        public static DecodedVietQr Decode(string payload) => EMVCo.Decode(payload);

        public static DecodedVietQr Parse(string payload) => EMVCo.Decode(payload);
    }

    public static class QRPay
    {
        public static DecodedVietQr Parse(string payload) => EMVCo.Decode(payload);

        public static string Build(string bankBinOrCode, string account, long amount = 0, string? memo = null, string? accountName = null, string serviceType = EMVCo.ServiceAccount)
        {
            string bin = BankCatalog.NormalizeToBin(bankBinOrCode);
            return EMVCo.Build(bin, account, amount, memo, accountName, serviceType);
        }
    }
}
