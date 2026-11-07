using System;
using System.Collections.Generic;
using System.Security.Cryptography;
using System.Text;

namespace VietQR.Core
{
    public class VNPayGateway
    {
        private readonly string _tmnCode;
        private readonly string _hashSecret;
        private readonly string _paymentUrl;
        private readonly bool _testMode;

        public VNPayGateway(string tmnCode, string hashSecret, bool testMode = true)
        {
            _tmnCode = tmnCode ?? throw new ArgumentNullException(nameof(tmnCode));
            _hashSecret = hashSecret ?? throw new ArgumentNullException(nameof(hashSecret));
            _testMode = testMode;
            _paymentUrl = testMode
                ? "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html"
                : "https://pay.vnpayment.vn/paymentv2/vpcpay.html";
        }

        public string BuildPaymentUrl(
            long amount,
            string orderInfo,
            string txnRef,
            string ipAddr,
            string returnUrl,
            string? bankCode = null,
            string orderType = "other",
            string locale = "vn")
        {
            var data = new SortedDictionary<string, string>(StringComparer.Ordinal)
            {
                ["vnp_Version"] = "2.1.0",
                ["vnp_Command"] = "pay",
                ["vnp_TmnCode"] = _tmnCode,
                ["vnp_Amount"] = (amount * 100).ToString(),
                ["vnp_CreateDate"] = DateTime.UtcNow.AddHours(7).ToString("yyyyMMddHHmmss"),
                ["vnp_CurrCode"] = "VND",
                ["vnp_IpAddr"] = ipAddr,
                ["vnp_Locale"] = string.IsNullOrWhiteSpace(locale) ? "vn" : locale,
                ["vnp_OrderInfo"] = orderInfo,
                ["vnp_OrderType"] = string.IsNullOrWhiteSpace(orderType) ? "other" : orderType,
                ["vnp_ReturnUrl"] = returnUrl,
                ["vnp_TxnRef"] = txnRef
            };

            if (!string.IsNullOrWhiteSpace(bankCode))
            {
                data["vnp_BankCode"] = bankCode!.Trim();
            }

            var hashData = new StringBuilder();
            var query = new StringBuilder();

            bool first = true;
            foreach (var kv in data)
            {
                if (string.IsNullOrEmpty(kv.Value)) continue;

                if (!first)
                {
                    hashData.Append('&');
                    query.Append('&');
                }
                first = false;

                hashData.Append(Uri.EscapeDataString(kv.Key)).Append('=').Append(Uri.EscapeDataString(kv.Value));
                query.Append(Uri.EscapeDataString(kv.Key)).Append('=').Append(Uri.EscapeDataString(kv.Value));
            }

            string secureHash = HmacSha512(_hashSecret, hashData.ToString());
            query.Append("&vnp_SecureHash=").Append(secureHash);

            return $"{_paymentUrl}?{query}";
        }

        public (bool IsValid, string? ResponseCode) VerifyReturn(IDictionary<string, string> queryParams)
        {
            if (!queryParams.TryGetValue("vnp_SecureHash", out var vnpSecureHash) || string.IsNullOrEmpty(vnpSecureHash))
            {
                return (false, null);
            }

            var filtered = new SortedDictionary<string, string>(StringComparer.Ordinal);
            foreach (var kv in queryParams)
            {
                if (kv.Key.StartsWith("vnp_", StringComparison.OrdinalIgnoreCase)
                    && !kv.Key.Equals("vnp_SecureHash", StringComparison.OrdinalIgnoreCase)
                    && !kv.Key.Equals("vnp_SecureHashType", StringComparison.OrdinalIgnoreCase)
                    && !string.IsNullOrEmpty(kv.Value))
                {
                    filtered[kv.Key] = kv.Value;
                }
            }

            var hashData = new StringBuilder();
            bool first = true;
            foreach (var kv in filtered)
            {
                if (!first) hashData.Append('&');
                first = false;
                hashData.Append(Uri.EscapeDataString(kv.Key)).Append('=').Append(Uri.EscapeDataString(kv.Value));
            }

            string calculated = HmacSha512(_hashSecret, hashData.ToString());
            bool isValid = string.Equals(calculated, vnpSecureHash, StringComparison.OrdinalIgnoreCase);

            queryParams.TryGetValue("vnp_ResponseCode", out var code);
            return (isValid, code);
        }

        private static string HmacSha512(string key, string input)
        {
            var keyBytes = Encoding.UTF8.GetBytes(key);
            var inputBytes = Encoding.UTF8.GetBytes(input);
            using var hmac = new HMACSHA512(keyBytes);
            var hash = hmac.ComputeHash(inputBytes);
            var sb = new StringBuilder(hash.Length * 2);
            foreach (byte b in hash)
            {
                sb.Append(b.ToString("x2"));
            }
            return sb.ToString();
        }
    }
}
