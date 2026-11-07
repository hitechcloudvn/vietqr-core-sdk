package io.vietqr;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.InputStream;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.*;

public class Deeplink {
    public static class BankApp {
        public String appId;
        public String appName;
        public String bankName;
        public String bankCode;
        public String bin;
        public String iosScheme;
        public String androidIntentHost;
        public String androidScheme;
        public String androidPackage;
        public boolean autofill;

        public BankApp(JSONObject o) {
            this.appId = o.optString("appId", "");
            this.appName = o.optString("appName", "");
            this.bankName = o.optString("bankName", "");
            this.bankCode = o.optString("bankCode", "");
            this.bin = o.optString("bin", "");
            this.iosScheme = o.optString("iosScheme", "");
            this.androidIntentHost = o.optString("androidIntentHost", "");
            this.androidScheme = o.optString("androidScheme", "");
            this.androidPackage = o.optString("androidPackage", "");
            this.autofill = o.optBoolean("autofill", false);
        }
    }

    private static final Map<String, BankApp> BY_APP = new HashMap<>();

    static {
        try {
            InputStream is = Deeplink.class.getResourceAsStream("/deeplinks.json");
            if (is != null) {
                Scanner s = new Scanner(is, StandardCharsets.UTF_8.name()).useDelimiter("\\A");
                String json = s.hasNext() ? s.next() : "[]";
                JSONArray arr = new JSONArray(json);
                for (int i = 0; i < arr.length(); i++) {
                    BankApp app = new BankApp(arr.getJSONObject(i));
                    BY_APP.put(app.appId.toLowerCase(), app);
                    BY_APP.put(app.bankCode.toLowerCase(), app);
                    BY_APP.put(app.bin, app);
                }
            }
        } catch (Exception ignored) {
        }
    }

    public static BankApp find(String appId) {
        if (appId == null) return null;
        return BY_APP.get(appId.trim().toLowerCase());
    }

    public static String generate(String appId, String bankBinOrCode, String account, long amount, String memo, boolean forIos) {
        BankApp app = find(appId);
        if (app == null) {
            throw new IllegalArgumentException("Bank app '" + appId + "' not found for deeplink");
        }
        String bin = BankCatalog.normalizeToBin(bankBinOrCode);

        try {
            if (forIos && app.iosScheme != null && !app.iosScheme.isEmpty()) {
                if ("mb".equalsIgnoreCase(app.appId)) {
                    return app.iosScheme + "transfer?bank=" + URLEncoder.encode(bin, "UTF-8")
                            + "&acc=" + URLEncoder.encode(account, "UTF-8") + "&amount=" + amount;
                }
                if ("bidv".equalsIgnoreCase(app.appId)) {
                    return app.iosScheme + "payment?bank=" + URLEncoder.encode(bin, "UTF-8")
                            + "&acc=" + URLEncoder.encode(account, "UTF-8") + "&amount=" + amount;
                }
                return app.iosScheme;
            }

            String fallback = "/qr/pay?app=" + URLEncoder.encode(app.appId, "UTF-8")
                    + "&ba=" + URLEncoder.encode(account + "@" + bin, "UTF-8")
                    + "&am=" + amount
                    + "&tn=" + URLEncoder.encode(memo != null ? memo : "", "UTF-8");

            return "intent://" + app.androidIntentHost
                    + "#Intent;scheme=" + app.androidScheme
                    + ";package=" + app.androidPackage
                    + ";S.browser_fallback_url=" + URLEncoder.encode(fallback, "UTF-8")
                    + ";end";
        } catch (Exception e) {
            throw new RuntimeException("Failed to encode deeplink URL", e);
        }
    }
}
