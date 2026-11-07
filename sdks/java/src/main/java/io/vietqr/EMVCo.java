package io.vietqr;

import java.text.Normalizer;
import java.util.regex.Pattern;

public class EMVCo {
    public static final String NAPAS_AID = "A000000727";
    public static final String SERVICE_ACCOUNT = "QRIBFTTA";
    public static final String SERVICE_CARD = "QRIBFTTC";
    public static final String CURRENCY_VND = "704";
    public static final String COUNTRY_VN = "VN";

    private static final Pattern DIACRITICS = Pattern.compile("\\p{InCombiningDiacriticalMarks}+");

    public static int crc16(byte[] data) {
        int crc = 0xFFFF;
        for (byte b : data) {
            crc ^= (b & 0xFF) << 8;
            for (int i = 0; i < 8; i++) {
                if ((crc & 0x8000) != 0) {
                    crc = ((crc << 1) ^ 0x1021) & 0xFFFF;
                } else {
                    crc = (crc << 1) & 0xFFFF;
                }
            }
        }
        return crc & 0xFFFF;
    }

    public static String crc16Hex(byte[] data) {
        int crc = crc16(data);
        return String.format("%04X", crc);
    }

    public static String stripAccents(String s) {
        if (s == null) return "";
        String normalized = Normalizer.normalize(s, Normalizer.Form.NFD);
        String withoutAccents = DIACRITICS.matcher(normalized).replaceAll("");
        return withoutAccents.replace('đ', 'd').replace('Đ', 'D');
    }

    public static String sanitizeMemo(String memo, int maxLen) {
        if (memo == null) return "";
        String clean = stripAccents(memo)
                .replaceAll("[^a-zA-Z0-9 _-]", " ")
                .trim()
                .replaceAll("\\s+", " ");
        int limit = Math.min(Math.max(1, maxLen), 50);
        if (clean.length() > limit) {
            return clean.substring(0, limit).trim();
        }
        return clean;
    }

    public static String sanitizeName(String name) {
        if (name == null) return "";
        String clean = stripAccents(name)
                .toUpperCase()
                .replaceAll("[^A-Z0-9 ]", " ")
                .trim()
                .replaceAll("\\s+", " ");
        if (clean.length() > 25) {
            return clean.substring(0, 25).trim();
        }
        return clean;
    }

    public static String tlv(String tag, String value) {
        return String.format("%s%02d%s", tag, value.length(), value);
    }

    public static String build(String bankBin, String account, long amount, String memo, String accountName, String serviceType) {
        String cleanBin = bankBin.replaceAll("\\D", "");
        if (cleanBin.length() != 6) {
            throw new IllegalArgumentException("Invalid Bank BIN: " + bankBin + ", expected 6 digits");
        }

        String cleanAcc = account.replaceAll("[^a-zA-Z0-9]", "");
        if (cleanAcc.isEmpty()) {
            throw new IllegalArgumentException("Account number cannot be empty");
        }

        String subAcc = tlv("00", cleanBin) + tlv("01", cleanAcc);
        String svc = (serviceType != null && !serviceType.isEmpty()) ? serviceType : SERVICE_ACCOUNT;
        String tag38 = tlv("00", NAPAS_AID) + tlv("01", subAcc) + tlv("02", svc);

        StringBuilder sb = new StringBuilder(512);
        sb.append(tlv("00", "01")); // Version
        sb.append(tlv("01", amount > 0 ? "12" : "11")); // Point of Initiation
        sb.append(tlv("38", tag38));
        sb.append(tlv("53", CURRENCY_VND));

        if (amount > 0) {
            sb.append(tlv("54", String.valueOf(amount)));
        }

        sb.append(tlv("58", COUNTRY_VN));

        if (accountName != null && !accountName.trim().isEmpty()) {
            String cleanName = sanitizeName(accountName);
            if (!cleanName.isEmpty()) {
                sb.append(tlv("59", cleanName));
            }
        }

        if (memo != null && !memo.trim().isEmpty()) {
            String cleanMemo = sanitizeMemo(memo, 50);
            if (!cleanMemo.isEmpty()) {
                sb.append(tlv("62", tlv("08", cleanMemo)));
            }
        }

        sb.append("6304");
        String crc = crc16Hex(sb.toString().getBytes(java.nio.charset.StandardCharsets.US_ASCII));
        sb.append(crc);

        return sb.toString();
    }

    public static boolean verifyCRC(String payload) {
        if (payload == null || payload.trim().length() < 8) return false;
        String trimmed = payload.trim();
        int dataLen = trimmed.length() - 4;
        String expected = crc16Hex(trimmed.substring(0, dataLen).getBytes(java.nio.charset.StandardCharsets.US_ASCII));
        return trimmed.substring(dataLen).equalsIgnoreCase(expected);
    }

    public static final String VNPAY_AID = "A000000775";

    public static String buildVNPay(
            String merchantId,
            String merchantName,
            long amount,
            String store,
            String terminal,
            String billNumber,
            String mobileNumber,
            String loyaltyNumber,
            String reference,
            String customerLabel,
            String purpose) {
        StringBuilder sb = new StringBuilder(512);
        sb.append(tlv("00", "01"));
        sb.append(tlv("01", amount > 0 ? "12" : "11"));

        String provider = tlv("00", VNPAY_AID) + tlv("01", merchantId);
        sb.append(tlv("26", provider));

        sb.append(tlv("53", CURRENCY_VND));
        if (amount > 0) {
            sb.append(tlv("54", String.valueOf(amount)));
        }
        sb.append(tlv("58", COUNTRY_VN));

        if (merchantName != null && !merchantName.trim().isEmpty()) {
            String cleanName = sanitizeName(merchantName);
            if (!cleanName.isEmpty()) {
                sb.append(tlv("59", cleanName));
            }
        }

        StringBuilder addData = new StringBuilder(128);
        if (billNumber != null && !billNumber.isEmpty()) addData.append(tlv("01", billNumber));
        if (mobileNumber != null && !mobileNumber.isEmpty()) addData.append(tlv("02", mobileNumber));
        if (store != null && !store.isEmpty()) addData.append(tlv("03", stripAccents(store)));
        if (loyaltyNumber != null && !loyaltyNumber.isEmpty()) addData.append(tlv("04", loyaltyNumber));
        if (reference != null && !reference.isEmpty()) addData.append(tlv("05", reference));
        if (customerLabel != null && !customerLabel.isEmpty()) addData.append(tlv("06", customerLabel));
        if (terminal != null && !terminal.isEmpty()) addData.append(tlv("07", terminal));
        if (purpose != null && !purpose.isEmpty()) addData.append(tlv("08", sanitizeMemo(purpose, 50)));

        if (addData.length() > 0) {
            sb.append(tlv("62", addData.toString()));
        }

        sb.append("6304");
        String crc = crc16Hex(sb.toString().getBytes(java.nio.charset.StandardCharsets.US_ASCII));
        sb.append(crc);

        return sb.toString();
    }
}
