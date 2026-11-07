namespace VietQR.FSharp

open System
open System.Text

module Core =
    let crc16 (data: byte[]) : uint16 =
        let mutable crc = 0xFFFFus
        for b in data do
            crc <- crc ^^^ (uint16 b <<< 8)
            for _ in 0 .. 7 do
                if (crc &&& 0x8000us) <> 0us then
                    crc <- ((crc <<< 1) ^^^ 0x1021us) &&& 0xFFFFus
                else
                    crc <- (crc <<< 1) &&& 0xFFFFus
        crc

    let formatTlv (tag: string) (value: string) : string =
        let len = Encoding.UTF8.GetByteCount(value)
        sprintf "%s%02d%s" tag len value

    let quicklink (bankBin: string) (account: string) (template: string) (amount: int64) (memo: string) (format: string) (baseUrl: string) : string =
        let ext = if String.Equals(format, "svg", StringComparison.OrdinalIgnoreCase) then ".svg" else ".png"
        let baseClean = baseUrl.TrimEnd('/')
        let slug = sprintf "%s-%s-%s%s" bankBin account template ext
        let queryParams = [
            if amount > 0L then yield sprintf "amount=%d" amount
            if not (String.IsNullOrWhiteSpace memo) then yield sprintf "addInfo=%s" (Uri.EscapeDataString(memo.Trim()))
        ]
        let query = if queryParams.IsEmpty then "" else "?" + String.Join("&", queryParams)
        sprintf "%s/%s%s" baseClean slug query
