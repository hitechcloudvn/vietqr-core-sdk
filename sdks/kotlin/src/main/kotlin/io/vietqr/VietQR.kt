package io.vietqr

class VietQR(val bank: String, val account: String) {
    var amount: Long = 0
    var memo: String = ""
    var accountName: String = ""
    var service: String = EMVCo.SERVICE_ACCOUNT
    var initMethod: String = ""

    fun amount(amt: Long) = apply { amount = amt }
    fun memo(note: String) = apply { memo = note }
    fun accountName(name: String) = apply { accountName = name }
    fun service(srv: String) = apply { service = srv }
    fun initMethod(method: String) = apply { initMethod = method }

    fun build(): String {
        val sb = StringBuilder()

        // 00: Version
        sb.append(EMVCo.formatTlv("00", "01"))

        // 01: Initiation method
        val method = if (initMethod.isNotEmpty()) initMethod else if (amount > 0) "12" else "11"
        sb.append(EMVCo.formatTlv("01", method))

        // 38: VietQR Merchant Account Info
        val consumerData = StringBuilder()
        consumerData.append(EMVCo.formatTlv("00", bank))
        consumerData.append(EMVCo.formatTlv("01", EMVCo.sanitizeAccount(account)))

        val providerData = StringBuilder()
        providerData.append(EMVCo.formatTlv("00", EMVCo.NAPAS_GUID))
        providerData.append(EMVCo.formatTlv("01", consumerData.toString()))
        providerData.append(EMVCo.formatTlv("02", service))

        sb.append(EMVCo.formatTlv("38", providerData.toString()))

        // 53: Currency (704 = VND)
        sb.append(EMVCo.formatTlv("53", EMVCo.CURRENCY_VND))

        // 54: Amount
        if (amount > 0) {
            sb.append(EMVCo.formatTlv("54", amount.toString()))
        }

        // 58: Country Code
        sb.append(EMVCo.formatTlv("58", EMVCo.COUNTRY_VN))

        // 59: Merchant Name
        if (accountName.isNotEmpty()) {
            sb.append(EMVCo.formatTlv("59", EMVCo.sanitizeName(accountName)))
        }

        // 62: Additional Data (08 = Purpose/Memo)
        if (memo.isNotEmpty()) {
            val cleanMemo = EMVCo.sanitizeMemo(memo)
            val addData = EMVCo.formatTlv("08", cleanMemo)
            sb.append(EMVCo.formatTlv("62", addData))
        }

        // 63: CRC prefix
        val raw = "${sb}6304"
        val crc = EMVCo.generateCrc(raw)
        return "$raw$crc"
    }

    companion object {
        fun createMoMoQR(accountNumber: String, amount: Long = 0): VietQR {
            return VietQR("971025", accountNumber).amount(amount)
        }

        fun createZaloPayQR(accountNumber: String, amount: Long = 0): VietQR {
            return VietQR("970454", accountNumber).amount(amount)
        }
    }
}
