using System;
using System.Collections.Generic;
using System.IO;
using System.Text.Json;

namespace VietQR.Core
{
    public class BankAppDeeplink
    {
        public string AppId { get; set; } = string.Empty;
        public string AppName { get; set; } = string.Empty;
        public string BankName { get; set; } = string.Empty;
        public string BankCode { get; set; } = string.Empty;
        public string Bin { get; set; } = string.Empty;
        public string? IosScheme { get; set; }
        public string AndroidIntentHost { get; set; } = string.Empty;
        public string AndroidScheme { get; set; } = string.Empty;
        public string AndroidPackage { get; set; } = string.Empty;
        public bool Autofill { get; set; }
    }

    public static class Deeplink
    {
        private static readonly List<BankAppDeeplink> AllDeeplinks = new();
        private static readonly Dictionary<string, BankAppDeeplink> ByApp = new(StringComparer.OrdinalIgnoreCase);

        static Deeplink()
        {
            try
            {
                var assembly = typeof(Deeplink).Assembly;
                using var stream = assembly.GetManifestResourceStream("VietQR.Core.Resources.deeplinks.json");
                if (stream != null)
                {
                    using var reader = new StreamReader(stream);
                    var json = reader.ReadToEnd();
                    var list = JsonSerializer.Deserialize<List<BankAppDeeplink>>(json, new JsonSerializerOptions
                    {
                        PropertyNameCaseInsensitive = true
                    });
                    if (list != null)
                    {
                        AllDeeplinks.AddRange(list);
                        foreach (var d in list)
                        {
                            ByApp[d.AppId] = d;
                            ByApp[d.BankCode] = d;
                            ByApp[d.Bin] = d;
                        }
                    }
                }
            }
            catch
            {
            }
        }

        public static IReadOnlyList<BankAppDeeplink> GetAll() => AllDeeplinks.AsReadOnly();
        public static IReadOnlyList<BankAppDeeplink> GetAllDeeplinks() => AllDeeplinks.AsReadOnly();

        public static BankAppDeeplink? Find(string appId)
        {
            if (string.IsNullOrWhiteSpace(appId)) return null;
            return ByApp.TryGetValue(appId.Trim(), out var app) ? app : null;
        }

        public static string Generate(string appId, string bankBinOrCode, string account, long amount = 0, string? memo = null, bool forIos = false)
        {
            var app = Find(appId);
            if (app == null)
                throw new ArgumentException($"Bank app '{appId}' not supported for deeplink.");

            string bin = BankCatalog.NormalizeToBin(bankBinOrCode);

            if (forIos && !string.IsNullOrEmpty(app.IosScheme))
            {
                if ("mb".Equals(app.AppId, StringComparison.OrdinalIgnoreCase))
                    return $"{app.IosScheme}transfer?bank={Uri.EscapeDataString(bin)}&acc={Uri.EscapeDataString(account)}&amount={amount}";
                if ("bidv".Equals(app.AppId, StringComparison.OrdinalIgnoreCase))
                    return $"{app.IosScheme}payment?bank={Uri.EscapeDataString(bin)}&acc={Uri.EscapeDataString(account)}&amount={amount}";
                return app.IosScheme!;
            }

            string fallback = $"/qr/pay?app={Uri.EscapeDataString(app.AppId)}&ba={Uri.EscapeDataString(account)}@{Uri.EscapeDataString(bin)}&am={amount}&tn={Uri.EscapeDataString(memo ?? string.Empty)}";

            return $"intent://{app.AndroidIntentHost}#Intent;scheme={app.AndroidScheme};package={app.AndroidPackage};S.browser_fallback_url={Uri.EscapeDataString(fallback)};end";
        }
    }
}
