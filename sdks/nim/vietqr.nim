import strutils, strformat, uri

proc crc16*(data: string): uint16 =
  var crc: uint16 = 0xFFFF
  for ch in data:
    let b = ord(ch).uint16
    crc = crc xor (b shl 8)
    for i in 0 ..< 8:
      if (crc and 0x8000) != 0:
        crc = ((crc shl 1) xor 0x1021) and 0xFFFF
      else:
        crc = (crc shl 1) and 0xFFFF
  return crc

proc formatTlv*(tag: string, val: string): string =
  let lenStr = align($(val.len), 2, '0')
  return &"{tag}{lenStr}{val}"

proc quicklink*(
  bankBin: string,
  account: string,
  template: string = "compact2",
  amount: int64 = 0,
  memo: string = "",
  baseUrl: string = "/image",
  format: string = "png"
): string =
  let ext = if format.toLowerAscii == "svg": ".svg" else: ".png"
  let slug = &"{bankBin}-{account}-{template}{ext}"
  var params: seq[string] = @[]
  if amount > 0: params.add(&"amount={amount}")
  if memo.len > 0: params.add(&"addInfo={encodeUrl(memo)}")
  let query = if params.len > 0: "?" & params.join("&") else: ""
  return &"{baseUrl.strip(trailing = true, chars = {'/'})}/{slug}{query}"
