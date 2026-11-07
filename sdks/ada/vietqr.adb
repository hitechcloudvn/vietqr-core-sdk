package body VietQR is
   function CRC16 (Data : String) return Word16 is
      CRC : Word16 := 16#FFFF#;
      B   : Word16;
   begin
      for I in Data'Range loop
         B := Character'Pos (Data (I));
         CRC := CRC xor (B * 256);
         for J in 1 .. 8 loop
            if (CRC and 16#8000#) /= 0 then
               CRC := ((CRC * 2) xor 16#1021#) and 16#FFFF#;
            else
               CRC := (CRC * 2) and 16#FFFF#;
            end if;
         end loop;
      end loop;
      return CRC;
   end CRC16;

   function Format_TLV (Tag : String; Value : String) return String is
      Len : constant Natural := Value'Length;
   begin
      if Len < 10 then
         return Tag & "0" & Natural'Image (Len)(2 .. 2) & Value;
      else
         return Tag & Natural'Image (Len)(2 .. 3) & Value;
      end if;
   end Format_TLV;

   function QuickLink (Bank_BIN : String; Account : String; Template : String := "compact2"; Format : String := "png") return String is
      Ext : constant String := (if Format = "svg" then ".svg" else ".png");
   begin
      return "/image/" & Bank_BIN & "-" & Account & "-" & Template & Ext;
   end QuickLink;
end VietQR;
