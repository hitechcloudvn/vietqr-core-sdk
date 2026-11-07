package io.vietqr;

import java.net.URLEncoder;

public class QuickLink {
    /**
     * Generates a self-hosted quicklink image URL for embedding in web/mobile apps.
     * Defaults to relative path "/image".
     */
    public static String generate(
            String baseUrl,
            String bankBinOrCode,
            String account,
            String template,
            long amount,
            String memo,
            String accountName
    ) {
        String base = (baseUrl != null && !baseUrl.trim().isEmpty()) ? baseUrl.replaceAll("/+$", "") : "/image";
        String bin = BankCatalog.normalizeToBin(bankBinOrCode);
        String tpl = (template != null && !template.trim().isEmpty()) ? template : "compact2";

        StringBuilder sb = new StringBuilder();
        sb.append(base).append("/").append(bin).append("-").append(account).append("-").append(tpl).append(".png");

        boolean hasQuery = false;
        try {
            if (amount > 0) {
                sb.append("?amount=").append(amount);
                hasQuery = true;
            }
            if (memo != null && !memo.trim().isEmpty()) {
                sb.append(hasQuery ? "&" : "?").append("addInfo=").append(URLEncoder.encode(memo.trim(), "UTF-8"));
                hasQuery = true;
            }
            if (accountName != null && !accountName.trim().isEmpty()) {
                sb.append(hasQuery ? "&" : "?").append("accountName=").append(URLEncoder.encode(accountName.trim(), "UTF-8"));
            }
        } catch (Exception ignored) {
        }

        return sb.toString();
    }
}
