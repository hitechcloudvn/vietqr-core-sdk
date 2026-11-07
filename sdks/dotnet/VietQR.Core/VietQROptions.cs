using System;
using System.Collections.Generic;

namespace VietQR.Core
{
    public class VietQROptions
    {
        public string DefaultBank { get; set; } = "970422";
        public string DefaultAccount { get; set; } = string.Empty;
        public string DefaultAccountName { get; set; } = string.Empty;
        public string DefaultTemplate { get; set; } = "compact2";
        public string GatewayUrl { get; set; } = "https://vietqr.net";
    }

    public interface IVietQRService
    {
        string Generate(string? bank = null, string? account = null, long? amount = null, string? memo = null, string? name = null);
        string QuickLinkUrl(string? bank = null, string? account = null, long? amount = null, string? memo = null, string? template = null, string? domain = null);
        BankInfo? FindBank(string identifier);
        IReadOnlyList<BankInfo> AllBanks();
    }

    public class VietQRService : IVietQRService
    {
        private readonly VietQROptions _options;

        public VietQRService(VietQROptions? options = null)
        {
            _options = options ?? new VietQROptions();
        }

        public string Generate(string? bank = null, string? account = null, long? amount = null, string? memo = null, string? name = null)
        {
            var targetBank = bank ?? _options.DefaultBank;
            var targetAccount = account ?? _options.DefaultAccount;
            var targetName = name ?? _options.DefaultAccountName;

            var v = VietQR.Create(targetBank, targetAccount);
            if (amount.HasValue) v.WithAmount(amount.Value);
            if (!string.IsNullOrEmpty(memo)) v.WithMemo(memo!);
            if (!string.IsNullOrEmpty(targetName)) v.WithAccountName(targetName);

            return v.Build();
        }

        public string QuickLinkUrl(string? bank = null, string? account = null, long? amount = null, string? memo = null, string? template = null, string? domain = null)
        {
            var targetBank = bank ?? _options.DefaultBank;
            var targetAccount = account ?? _options.DefaultAccount;
            var targetTemplate = template ?? _options.DefaultTemplate;
            var targetDomain = domain ?? _options.GatewayUrl;

            return QuickLink.Generate(
                targetBank,
                targetAccount,
                amount ?? 0,
                memo,
                _options.DefaultAccountName,
                targetTemplate,
                targetDomain
            );
        }

        public BankInfo? FindBank(string identifier) => BankCatalog.Find(identifier);

        public IReadOnlyList<BankInfo> AllBanks() => BankCatalog.GetAll();
    }
}
