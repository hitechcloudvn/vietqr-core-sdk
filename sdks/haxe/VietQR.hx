package;

class VietQR {
    public static function crc16(data:String):Int {
        var crc:Int = 0xFFFF;
        var bytes = haxe.io.Bytes.ofString(data);
        for (i in 0...bytes.length) {
            var b = bytes.get(i);
            crc ^= (b << 8);
            for (j in 0...8) {
                if ((crc & 0x8000) != 0) {
                    crc = ((crc << 1) ^ 0x1021) & 0xFFFF;
                } else {
                    crc = (crc << 1) & 0xFFFF;
                }
            }
        }
        return crc & 0xFFFF;
    }

    public static function quicklink(
        bankBin:String,
        account:String,
        template:String = "compact2",
        amount:Int = 0,
        memo:String = "",
        baseUrl:String = "/image",
        format:String = "png"
    ):String {
        var ext = (format.toLowerCase() == "svg") ? ".svg" : ".png";
        var slug = bankBin + "-" + account + "-" + template + ext;
        var base = StringTools.rtrim(baseUrl);
        var params = [];
        if (amount > 0) params.push("amount=" + amount);
        if (memo != "") params.push("addInfo=" + StringTools.urlEncode(memo));
        var query = params.length > 0 ? "?" + params.join("&") : "";
        return base + "/" + slug + query;
    }
}
