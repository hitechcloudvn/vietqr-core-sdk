using System;
using System.Collections.Generic;

namespace VietQR.Core
{
    public static class QuickLink
    {
        /// <summary>
        /// Generates a link-based QR image URL hosted on your self-hosted server or domain.
        /// Defaults to relative path "/image".
        /// </summary>
        public static string Generate(
            string bankBinOrCode,
            string account,
            long amount = 0,
            string? memo = null,
            string? accountName = null,
            string template = "compact2",
            string baseUrl = "/image")
        {
            string baseClean = (baseUrl ?? "/image").TrimEnd('/');
            string bin = BankCatalog.NormalizeToBin(bankBinOrCode);
            string tpl = string.IsNullOrWhiteSpace(template) ? "compact2" : template;

            string url = $"{baseClean}/{bin}-{account}-{tpl}.png";
            var queryParams = new List<string>();

            if (amount > 0)
                queryParams.Add($"amount={amount}");
            if (!string.IsNullOrWhiteSpace(memo))
                queryParams.Add($"addInfo={Uri.EscapeDataString(memo!.Trim())}");
            if (!string.IsNullOrWhiteSpace(accountName))
                queryParams.Add($"accountName={Uri.EscapeDataString(accountName!.Trim())}");

            if (queryParams.Count > 0)
                url += "?" + string.Join("&", queryParams);

            return url;
        }
    }
}
