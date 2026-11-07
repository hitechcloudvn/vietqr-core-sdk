package io.vietqr;

public class VietQR {
    private String bank;
    private String account;
    private long amount;
    private String memo;
    private String accountName;
    private String serviceType = EMVCo.SERVICE_ACCOUNT;

    public VietQR(String bankBinOrCode, String account) {
        this.bank = bankBinOrCode;
        this.account = account;
    }

    public static VietQR of(String bankBinOrCode, String account) {
        return new VietQR(bankBinOrCode, account);
    }

    public VietQR amount(long amount) {
        this.amount = amount;
        return this;
    }

    public VietQR memo(String memo) {
        this.memo = memo;
        return this;
    }

    public VietQR accountName(String accountName) {
        this.accountName = accountName;
        return this;
    }

    public VietQR serviceType(String serviceType) {
        this.serviceType = serviceType;
        return this;
    }

    public String build() {
        String bin = BankCatalog.normalizeToBin(this.bank);
        return EMVCo.build(bin, this.account, this.amount, this.memo, this.accountName, this.serviceType);
    }

    public String toQuickLink(String template, String baseUrl) {
        return QuickLink.generate(baseUrl, this.bank, this.account, template, this.amount, this.memo, this.accountName);
    }

    public String toQuickLink() {
        return toQuickLink("compact2", "/image");
    }

    public String toSvgUrl(String template, String baseUrl) {
        return QuickLink.generateSvg(baseUrl, this.bank, this.account, template, this.amount, this.memo, this.accountName);
    }

    public String toPngUrl(String template, String baseUrl) {
        return toQuickLink(template, baseUrl);
    }

    public String toDeeplink(String appId, boolean forIos) {
        return Deeplink.generate(appId, this.bank, this.account, this.amount, this.memo, forIos);
    }

    public static boolean verify(String payload) {
        return EMVCo.verifyCRC(payload);
    }
}
