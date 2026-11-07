package io.vietqr;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.*;

public class BankCatalog {
    public static class BankInfo {
        public int id;
        public String name;
        public String code;
        public String bin;
        public String shortName;
        public String logo;
        public String swiftCode;

        public BankInfo(JSONObject o) {
            this.id = o.optInt("id", 0);
            this.name = o.optString("name", "");
            this.code = o.optString("code", "");
            this.bin = o.optString("bin", "");
            this.shortName = o.optString("shortName", "");
            this.logo = o.optString("logo", "");
            this.swiftCode = o.optString("swiftCode", "");
        }
    }

    private static final Map<String, BankInfo> BY_BIN = new HashMap<>();
    private static final Map<String, BankInfo> BY_CODE = new HashMap<>();
    private static final List<BankInfo> ALL = new ArrayList<>();

    static {
        try {
            InputStream is = BankCatalog.class.getResourceAsStream("/banks.json");
            if (is != null) {
                Scanner s = new Scanner(is, StandardCharsets.UTF_8.name()).useDelimiter("\\A");
                String json = s.hasNext() ? s.next() : "[]";
                JSONArray arr = new JSONArray(json);
                for (int i = 0; i < arr.length(); i++) {
                    BankInfo b = new BankInfo(arr.getJSONObject(i));
                    ALL.add(b);
                    BY_BIN.put(b.bin.toLowerCase(), b);
                    BY_CODE.put(b.code.toLowerCase(), b);
                    BY_CODE.put(b.shortName.toLowerCase(), b);
                }
            }
        } catch (Exception ignored) {
        }
    }

    public static List<BankInfo> getAll() {
        return Collections.unmodifiableList(ALL);
    }

    public static BankInfo find(String codeOrBin) {
        if (codeOrBin == null) return null;
        String clean = codeOrBin.trim().toLowerCase();
        BankInfo b = BY_BIN.get(clean);
        if (b != null) return b;
        return BY_CODE.get(clean);
    }

    public static String normalizeToBin(String codeOrBin) {
        BankInfo b = find(codeOrBin);
        return b != null ? b.bin : (codeOrBin != null ? codeOrBin.trim() : "");
    }
}
