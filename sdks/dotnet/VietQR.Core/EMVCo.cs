using System;
using System.Globalization;
using System.Text;
using System.Text.RegularExpressions;

namespace VietQR.Core
{
    public static class EMVCo
    {
        public const string NapasAid = "A000000727";
        public const string ServiceAccount = "QRIBFTTA";
        public const string ServiceCard = "QRIBFTTC";
        public const string CurrencyVnd = "704";
        public const string CountryVn = "VN";

        public static ushort CalculateCrc16(byte[] data)
        {
            ushort crc = 0xFFFF;
            for (int i = 0; i < data.Length; i++)
            {
                crc ^= (ushort)(data[i] << 8);
                for (int b = 0; b < 8; b++)
                {
                    if ((crc & 0x8000) != 0)
                        crc = (ushort)((crc << 1) ^ 0x1021);
                    else
                        crc <<= 1;
                }
            }
            return crc;
        }

        public static string CalculateCrc16Hex(string asciiData)
        {
            byte[] bytes = Encoding.ASCII.GetBytes(asciiData);
            ushort crc = CalculateCrc16(bytes);
            return crc.ToString("X4");
        }

        public static string StripAccents(string text)
        {
            if (string.IsNullOrEmpty(text)) return string.Empty;
            string normalized = text.Normalize(NormalizationForm.FormD);
            var sb = new StringBuilder(normalized.Length);
            foreach (char c in normalized)
            {
                if (CharUnicodeInfo.GetUnicodeCategory(c) != UnicodeCategory.NonSpacingMark)
                {
                    if (c == 'đ') sb.Append('d');
                    else if (c == 'Đ') sb.Append('D');
                    else sb.Append(c);
                }
            }
            return sb.ToString().Normalize(NormalizationForm.FormC);
        }

        public static string SanitizeMemo(string memo, int maxLen = 50)
        {
            if (string.IsNullOrWhiteSpace(memo)) return string.Empty;
            string unaccented = StripAccents(memo);
            string cleaned = Regex.Replace(unaccented, @"[^a-zA-Z0-9 _-]", " ");
            cleaned = Regex.Replace(cleaned, @"\s+", " ").Trim();
            int limit = Math.Min(Math.Max(1, maxLen), 50);
            return cleaned.Length > limit ? cleaned.Substring(0, limit).Trim() : cleaned;
        }

        public static string SanitizeName(string name)
        {
            if (string.IsNullOrWhiteSpace(name)) return string.Empty;
            string unaccented = StripAccents(name).ToUpperInvariant();
            string cleaned = Regex.Replace(unaccented, @"[^A-Z0-9 ]", " ");
            cleaned = Regex.Replace(cleaned, @"\s+", " ").Trim();
            return cleaned.Length > 25 ? cleaned.Substring(0, 25).Trim() : cleaned;
        }

        public static string Tlv(string tag, string value)
        {
            return $"{tag}{value.Length:D2}{value}";
        }

        public static string Build(
            string bankBin,
            string account,
            long amount = 0,
            string? memo = null,
            string? accountName = null,
            string serviceType = ServiceAccount)
        {
            string cleanBin = Regex.Replace(bankBin ?? "", @"\D", "");
            if (cleanBin.Length != 6)
                throw new ArgumentException($"Invalid Bank BIN: '{bankBin}', expected 6 digits.");

            string cleanAcc = Regex.Replace(account ?? "", @"[^a-zA-Z0-9]", "");
            if (string.IsNullOrEmpty(cleanAcc))
                throw new ArgumentException("Account number cannot be empty.");

            string subAcc = Tlv("00", cleanBin) + Tlv("01", cleanAcc);
            string tag38 = Tlv("00", NapasAid) + Tlv("01", subAcc) + Tlv("02", serviceType);

            var sb = new StringBuilder(512);
            sb.Append(Tlv("00", "01")); // Version
            sb.Append(Tlv("01", amount > 0 ? "12" : "11")); // Initiation Method
            sb.Append(Tlv("38", tag38));
            sb.Append(Tlv("53", CurrencyVnd));

            if (amount > 0)
                sb.Append(Tlv("54", amount.ToString()));

            sb.Append(Tlv("58", CountryVn));

            if (!string.IsNullOrWhiteSpace(accountName))
            {
                string cleanName = SanitizeName(accountName!);
                if (!string.IsNullOrEmpty(cleanName))
                    sb.Append(Tlv("59", cleanName));
            }

            if (!string.IsNullOrWhiteSpace(memo))
            {
                string cleanMemo = SanitizeMemo(memo!, 50);
                if (!string.IsNullOrEmpty(cleanMemo))
                    sb.Append(Tlv("62", Tlv("08", cleanMemo)));
            }

            sb.Append("6304");
            string crc = CalculateCrc16Hex(sb.ToString());
            sb.Append(crc);

            return sb.ToString();
        }

        public static bool VerifyCrc(string payload)
        {
            if (string.IsNullOrWhiteSpace(payload) || payload.Trim().Length < 8)
                return false;
            string trimmed = payload.Trim();
            int dataLen = trimmed.Length - 4;
            string expected = CalculateCrc16Hex(trimmed.Substring(0, dataLen));
            return trimmed.Substring(dataLen).Equals(expected, StringComparison.OrdinalIgnoreCase);
        }

        public const string VNPayAid = "A000000775";

        public static string BuildVNPay(
            string merchantId,
            string merchantName,
            long amount = 0,
            string? store = null,
            string? terminal = null,
            string? billNumber = null,
            string? mobileNumber = null,
            string? loyaltyNumber = null,
            string? reference = null,
            string? customerLabel = null,
            string? purpose = null)
        {
            var sb = new StringBuilder(512);
            sb.Append(Tlv("00", "01"));
            sb.Append(Tlv("01", amount > 0 ? "12" : "11"));

            string provider = Tlv("00", VNPayAid) + Tlv("01", merchantId);
            sb.Append(Tlv("26", provider));

            sb.Append(Tlv("53", CurrencyVnd));
            if (amount > 0)
                sb.Append(Tlv("54", amount.ToString()));
            sb.Append(Tlv("58", CountryVn));

            if (!string.IsNullOrWhiteSpace(merchantName))
            {
                string cleanName = SanitizeName(merchantName);
                if (!string.IsNullOrEmpty(cleanName))
                    sb.Append(Tlv("59", cleanName));
            }

            var addData = new StringBuilder(128);
            if (!string.IsNullOrEmpty(billNumber)) addData.Append(Tlv("01", billNumber!));
            if (!string.IsNullOrEmpty(mobileNumber)) addData.Append(Tlv("02", mobileNumber!));
            if (!string.IsNullOrEmpty(store)) addData.Append(Tlv("03", StripAccents(store!)));
            if (!string.IsNullOrEmpty(loyaltyNumber)) addData.Append(Tlv("04", loyaltyNumber!));
            if (!string.IsNullOrEmpty(reference)) addData.Append(Tlv("05", reference!));
            if (!string.IsNullOrEmpty(customerLabel)) addData.Append(Tlv("06", customerLabel!));
            if (!string.IsNullOrEmpty(terminal)) addData.Append(Tlv("07", terminal!));
            if (!string.IsNullOrEmpty(purpose)) addData.Append(Tlv("08", SanitizeMemo(purpose!, 50)));

            if (addData.Length > 0)
                sb.Append(Tlv("62", addData.ToString()));

            sb.Append("6304");
            string crc = CalculateCrc16Hex(sb.ToString());
            sb.Append(crc);

            return sb.ToString();
        }
    }
}
