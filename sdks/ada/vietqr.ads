package VietQR is
   type Word16 is mod 2**16;

   function CRC16 (Data : String) return Word16;
   function Format_TLV (Tag : String; Value : String) return String;
   function QuickLink (Bank_BIN : String; Account : String; Template : String := "compact2"; Format : String := "png") return String;
end VietQR;
