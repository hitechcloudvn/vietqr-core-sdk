using System;
using System.Collections.Generic;
using System.IO;
using System.Reflection;
using System.Text.Json;

namespace VietQR.Core
{
    public class BankInfo
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Code { get; set; } = string.Empty;
        public string Bin { get; set; } = string.Empty;
        public string ShortName { get; set; } = string.Empty;
        public string Logo { get; set; } = string.Empty;
        public string? SwiftCode { get; set; }
    }

    public static class BankCatalog
    {
        private static readonly List<BankInfo> AllBanks = new();
        private static readonly Dictionary<string, BankInfo> ByBin = new(StringComparer.OrdinalIgnoreCase);
        private static readonly Dictionary<string, BankInfo> ByCode = new(StringComparer.OrdinalIgnoreCase);

        static BankCatalog()
        {
            try
            {
                var assembly = typeof(BankCatalog).Assembly;
                using var stream = assembly.GetManifestResourceStream("VietQR.Core.Resources.banks.json");
                if (stream != null)
                {
                    using var reader = new StreamReader(stream);
                    var json = reader.ReadToEnd();
                    var list = JsonSerializer.Deserialize<List<BankInfo>>(json, new JsonSerializerOptions
                    {
                        PropertyNameCaseInsensitive = true
                    });
                    if (list != null)
                    {
                        foreach (var b in list)
                        {
                            AllBanks.Add(b);
                            ByBin[b.Bin] = b;
                            ByCode[b.Code] = b;
                            ByCode[b.ShortName] = b;
                        }
                    }
                }
            }
            catch
            {
            }
        }

        public static IReadOnlyList<BankInfo> GetAll() => AllBanks.AsReadOnly();
        public static IReadOnlyList<BankInfo> GetAllBanks() => AllBanks.AsReadOnly();

        public static BankInfo? Find(string codeOrBin)
        {
            if (string.IsNullOrWhiteSpace(codeOrBin)) return null;
            string clean = codeOrBin.Trim();
            if (ByBin.TryGetValue(clean, out var byBin)) return byBin;
            if (ByCode.TryGetValue(clean, out var byCode)) return byCode;
            return null;
        }

        public static BankInfo? FindBank(string codeOrBin) => Find(codeOrBin);

        public static string NormalizeToBin(string codeOrBin)
        {
            var b = Find(codeOrBin);
            return b != null ? b.Bin : codeOrBin?.Trim() ?? string.Empty;
        }
    }
}
