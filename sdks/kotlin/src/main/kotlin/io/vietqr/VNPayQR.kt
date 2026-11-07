package io.vietqr

class VNPayQR(
    val merchantId: String,
    val merchantName: String,
    val store: String? = null,
    val terminal: String? = null,
    val amount: Long = 0,
    val billNumber: String? = null,
    val mobileNumber: String? = null,
    val loyaltyNumber: String? = null,
    val reference: String? = null,
    val customerLabel: String? = null,
    val purpose: String? = null
) {
    fun build(): String {
        val sb = StringBuilder()
        sb.append(EMVCo.formatTlv("00", "01"))
        sb.append(EMVCo.formatTlv("01", if (amount > 0) "12" else "11"))

        val provider = StringBuilder()
        provider.append(EMVCo.formatTlv("00", EMVCo.VNPAY_GUID))
        provider.append(EMVCo.formatTlv("01", merchantId))
        sb.append(EMVCo.formatTlv("26", provider.toString()))

        sb.append(EMVCo.formatTlv("53", EMVCo.CURRENCY_VND))
        if (amount > 0) {
            sb.append(EMVCo.formatTlv("54", amount.toString()))
        }
        sb.append(EMVCo.formatTlv("58", EMVCo.COUNTRY_VN))
        if (merchantName.isNotEmpty()) {
            sb.append(EMVCo.formatTlv("59", EMVCo.sanitizeName(merchantName)))
        }

        val addData = StringBuilder()
        if (!billNumber.isNullOrEmpty()) addData.append(EMVCo.formatTlv("01", billNumber))
        if (!mobileNumber.isNullOrEmpty()) addData.append(EMVCo.formatTlv("02", mobileNumber))
        if (!store.isNullOrEmpty()) addData.append(EMVCo.formatTlv("03", EMVCo.removeDiacritics(store)))
        if (!loyaltyNumber.isNullOrEmpty()) addData.append(EMVCo.formatTlv("04", loyaltyNumber))
        if (!reference.isNullOrEmpty()) addData.append(EMVCo.formatTlv("05", reference))
        if (!customerLabel.isNullOrEmpty()) addData.append(EMVCo.formatTlv("06", customerLabel))
        if (!terminal.isNullOrEmpty()) addData.append(EMVCo.formatTlv("07", terminal))
        if (!purpose.isNullOrEmpty()) addData.append(EMVCo.formatTlv("08", EMVCo.sanitizeMemo(purpose)))

        if (addData.isNotEmpty()) {
            sb.append(EMVCo.formatTlv("62", addData.toString()))
        }

        val raw = "${sb}6304"
        val crc = EMVCo.generateCrc(raw)
        return "$raw$crc"
    }
}
