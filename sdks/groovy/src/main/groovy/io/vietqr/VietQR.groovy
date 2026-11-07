package io.vietqr

import javax.crypto.Mac
import javax.crypto.spec.SecretKeySpec
import java.nio.charset.StandardCharsets

class VietQR {
    static int crc16(byte[] data) {
        int crc = 0xFFFF
        for (byte b : data) {
            crc ^= (b & 0xFF) << 8
            for (int i = 0; i < 8; i++) {
                if ((crc & 0x8000) != 0) {
                    crc = ((crc << 1) ^ 0x1021) & 0xFFFF
                } else {
                    crc = (crc << 1) & 0xFFFF
                }
            }
        }
        return crc & 0xFFFF
    }

    static String formatTlv(String tag, String value) {
        byte[] bytes = value.getBytes(StandardCharsets.UTF_8)
        return String.format("%s%02d%s", tag, bytes.length, value)
    }

    static String quicklink(String bankBin, String account, String template = 'compact2', long amount = 0, String memo = '', String accountName = '', String baseUrl = '/image', String format = 'png') {
        String base = baseUrl.replaceAll('/+$', '')
        String ext = format.equalsIgnoreCase('svg') ? '.svg' : '.png'
        String url = "${base}/${bankBin}-${account}-${template}${ext}"
        List<String> params = []
        if (amount > 0) params << "amount=${amount}"
        if (memo) params << "addInfo=${URLEncoder.encode(memo, 'UTF-8')}"
        if (accountName) params << "accountName=${URLEncoder.encode(accountName, 'UTF-8')}"
        return params ? "${url}?${params.join('&')}" : url
    }
}
