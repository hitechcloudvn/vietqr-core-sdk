package io.vietqr;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.*;

public class VNPayGateway {
    private final String tmnCode;
    private final String hashSecret;
    private final String paymentUrl;
    private final boolean testMode;

    public VNPayGateway(String tmnCode, String hashSecret, boolean testMode) {
        this.tmnCode = tmnCode;
        this.hashSecret = hashSecret;
        this.testMode = testMode;
        this.paymentUrl = testMode
                ? "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html"
                : "https://pay.vnpayment.vn/paymentv2/vpcpay.html";
    }

    public String buildPaymentUrl(
            long amount,
            String orderInfo,
            String txnRef,
            String ipAddr,
            String returnUrl,
            String bankCode,
            String orderType,
            String locale
    ) {
        Map<String, String> params = new TreeMap<>();
        params.put("vnp_Version", "2.1.0");
        params.put("vnp_Command", "pay");
        params.put("vnp_TmnCode", this.tmnCode);
        params.put("vnp_Amount", String.valueOf(amount * 100));
        params.put("vnp_CurrCode", "VND");
        params.put("vnp_TxnRef", txnRef);
        params.put("vnp_OrderInfo", orderInfo);
        params.put("vnp_OrderType", (orderType != null && !orderType.isEmpty()) ? orderType : "other");
        params.put("vnp_Locale", (locale != null && !locale.isEmpty()) ? locale : "vn");
        params.put("vnp_ReturnUrl", returnUrl);
        params.put("vnp_IpAddr", ipAddr);

        Calendar cld = Calendar.getInstance(TimeZone.getTimeZone("Etc/GMT+7"));
        SimpleDateFormat formatter = new SimpleDateFormat("yyyyMMddHHmmss");
        params.put("vnp_CreateDate", formatter.format(cld.getTime()));

        if (bankCode != null && !bankCode.trim().isEmpty()) {
            params.put("vnp_BankCode", bankCode.trim());
        }

        StringBuilder hashData = new StringBuilder();
        StringBuilder query = new StringBuilder();

        boolean first = true;
        for (Map.Entry<String, String> entry : params.entrySet()) {
            String val = entry.getValue();
            if (val != null && !val.isEmpty()) {
                try {
                    String encKey = URLEncoder.encode(entry.getKey(), StandardCharsets.US_ASCII.toString());
                    String encVal = URLEncoder.encode(val, StandardCharsets.US_ASCII.toString());

                    if (!first) {
                        hashData.append('&');
                        query.append('&');
                    }
                    first = false;

                    hashData.append(encKey).append('=').append(encVal);
                    query.append(encKey).append('=').append(encVal);
                } catch (Exception ignored) {
                }
            }
        }

        String secureHash = hmacSHA512(this.hashSecret, hashData.toString());
        query.append("&vnp_SecureHash=").append(secureHash);

        return this.paymentUrl + "?" + query;
    }

    public boolean verifyReturn(Map<String, String> queryParams) {
        String vnpSecureHash = queryParams.get("vnp_SecureHash");
        if (vnpSecureHash == null || vnpSecureHash.isEmpty()) {
            return false;
        }

        Map<String, String> filtered = new TreeMap<>();
        for (Map.Entry<String, String> entry : queryParams.entrySet()) {
            String k = entry.getKey();
            if (k.startsWith("vnp_") && !k.equals("vnp_SecureHash") && !k.equals("vnp_SecureHashType")) {
                if (entry.getValue() != null && !entry.getValue().isEmpty()) {
                    filtered.put(k, entry.getValue());
                }
            }
        }

        StringBuilder hashData = new StringBuilder();
        boolean first = true;
        for (Map.Entry<String, String> entry : filtered.entrySet()) {
            try {
                String encKey = URLEncoder.encode(entry.getKey(), StandardCharsets.US_ASCII.toString());
                String encVal = URLEncoder.encode(entry.getValue(), StandardCharsets.US_ASCII.toString());
                if (!first) hashData.append('&');
                first = false;
                hashData.append(encKey).append('=').append(encVal);
            } catch (Exception ignored) {
            }
        }

        String calculated = hmacSHA512(this.hashSecret, hashData.toString());
        return calculated.equalsIgnoreCase(vnpSecureHash);
    }

    private static String hmacSHA512(String key, String data) {
        try {
            Mac sha512Hmac = Mac.getInstance("HmacSHA512");
            SecretKeySpec secretKey = new SecretKeySpec(key.getBytes(StandardCharsets.UTF_8), "HmacSHA512");
            sha512Hmac.init(secretKey);
            byte[] bytes = sha512Hmac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder(2 * bytes.length);
            for (byte b : bytes) {
                sb.append(String.format("%02x", b & 0xff));
            }
            return sb.toString();
        } catch (Exception ex) {
            throw new RuntimeException("Failed to calculate HMAC-SHA512", ex);
        }
    }
}
