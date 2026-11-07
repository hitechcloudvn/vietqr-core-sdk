package {
    import flash.utils.ByteArray;

    public class VietQR {
        public static function crc16(str:String):uint {
            var bytes:ByteArray = new ByteArray();
            bytes.writeUTFBytes(str);
            var crc:uint = 0xFFFF;
            for (var i:int = 0; i < bytes.length; i++) {
                crc ^= (bytes[i] << 8);
                for (var j:int = 0; j < 8; j++) {
                    if ((crc & 0x8000) != 0) {
                        crc = ((crc << 1) ^ 0x1021) & 0xFFFF;
                    } else {
                        crc = (crc << 1) & 0xFFFF;
                    }
                }
            }
            return crc & 0xFFFF;
        }

        public static function quicklink(bankBin:String, account:String, template:String = "compact2", format:String = "png", baseUrl:String = "/image"):String {
            var ext:String = (format.toLowerCase() == "svg") ? ".svg" : ".png";
            return baseUrl + "/" + bankBin + "-" + account + "-" + template + ext;
        }
    }
}
