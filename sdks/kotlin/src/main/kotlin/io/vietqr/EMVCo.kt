package io.vietqr

import java.text.Normalizer
import java.util.regex.Pattern

object EMVCo {
    const val NAPAS_GUID = "A000000727"
    const val VNPAY_GUID = "A000000775"
    const val CURRENCY_VND = "704"
    const val COUNTRY_VN = "VN"
    const val SERVICE_ACCOUNT = "QRIBFTTA"
    const val SERVICE_CARD = "QRIBFTTC"

    /**
     * Compute CRC16-CCITT False (Poly: 0x1021, Init: 0xFFFF, no reflection)
     */
    fun crc16(input: String): Int {
        var crc = 0xFFFF
        for (b in input.toByteArray(Charsets.UTF_8)) {
            crc = crc xor ((b.toInt() and 0xFF) shl 8)
            for (i in 0 until 8) {
                crc = if ((crc and 0x8000) != 0) {
                    ((crc shl 1) xor 0x1021) and 0xFFFF
                } else {
                    (crc shl 1) and 0xFFFF
                }
            }
        }
        return crc and 0xFFFF
    }

    fun generateCrc(content: String): String {
        val hex = Integer.toHexString(crc16(content)).uppercase()
        return hex.padStart(4, '0')
    }

    fun verifyCrc(payload: String): Boolean {
        if (payload.length < 8) return false
        val prefix = payload.substring(0, payload.length - 4)
        val expected = payload.substring(payload.length - 4).uppercase()
        return generateCrc(prefix) == expected
    }

    fun formatTlv(tag: String, value: String?): String {
        if (value.isNullOrEmpty()) return ""
        val len = value.length.toString().padStart(2, '0')
        return "$tag$len$value"
    }

    fun removeDiacritics(text: String): String {
        var s = text
        s = s.replace('đ', 'd').replace('Đ', 'D')
        val normalized = Normalizer.normalize(s, Normalizer.Form.NFD)
        val pattern = Pattern.compile("\\p{InCombiningDiacriticalMarks}+")
        return pattern.matcher(normalized).replaceAll("")
    }

    fun sanitizeAccount(account: String): String {
        return account.replace(Regex("[^a-zA-Z0-9]"), "")
    }

    fun sanitizeMemo(memo: String): String {
        var clean = removeDiacritics(memo.trim()).replace(Regex("[^a-zA-Z0-9 \\-_.]"), "")
        if (clean.length > 50) clean = clean.substring(0, 50)
        return clean
    }

    fun sanitizeName(name: String): String {
        var clean = removeDiacritics(name.trim()).uppercase().replace(Regex("[^A-Z0-9 ]"), "")
        if (clean.length > 25) clean = clean.substring(0, 25)
        return clean
    }
}
