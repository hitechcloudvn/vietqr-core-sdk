public class VietQR {
    public static Integer crc16(String str) {
        Blob data = Blob.valueOf(str);
        List<Integer> bytes = new List<Integer>();
        String hex = EncodingUtil.convertToHex(data);
        for (Integer i = 0; i < hex.length(); i += 2) {
            bytes.add(Integer.valueOf(hex.substring(i, i + 2)));
        }

        Integer crc = 65535; // 0xFFFF
        for (Integer b : bytes) {
            crc = (crc ^ (b << 8)) & 65535;
            for (Integer j = 0; j < 8; j++) {
                if ((crc & 32768) != 0) {
                    crc = ((crc << 1) ^ 4129) & 65535;
                } else {
                    crc = (crc << 1) & 65535;
                }
            }
        }
        return crc;
    }

    public static String quicklink(String bankBin, String account, String template, Long amount, String memo, String format, String baseUrl) {
        String ext = (format != null && format.toLowerCase() == 'svg') ? '.svg' : '.png';
        String base = (baseUrl != null) ? baseUrl.removeEnd('/') : '/image';
        String tpl = (template != null) ? template : 'compact2';
        String slug = bankBin + '-' + account + '-' + tpl + ext;

        List<String> params = new List<String>();
        if (amount != null && amount > 0) params.add('amount=' + amount);
        if (String.isNotBlank(memo)) params.add('addInfo=' + EncodingUtil.urlEncode(memo, 'UTF-8'));

        String query = params.isEmpty() ? '' : '?' + String.join(params, '&');
        return base + '/' + slug + query;
    }
}
