let crc16 str =
  let crc = ref 0xFFFF in
  for i = 0 to String.length str - 1 do
    let b = Char.code str.[i] in
    crc := (!crc lxor (b lsl 8)) land 0xFFFF;
    for _ = 0 to 7 do
      if (!crc land 0x8000) <> 0 then
        crc := ((!crc lsl 1) lxor 0x1021) land 0xFFFF
      else
        crc := (!crc lsl 1) land 0xFFFF
    done
  done;
  !crc land 0xFFFF

let format_tlv tag value =
  Printf.sprintf "%s%02d%s" tag (String.length value) value

let quicklink ?(base_url="/image") ?(template="compact2") ?(amount=0) ?(memo="") ?(account_name="") ?(format="png") bank account =
  let ext = if String.lowercase_ascii format = "svg" then ".svg" else ".png" in
  let slug = Printf.sprintf "%s-%s-%s%s" bank account template ext in
  let params = ref [] in
  if amount > 0 then params := Printf.sprintf "amount=%d" amount :: !params;
  if memo <> "" then params := Printf.sprintf "addInfo=%s" memo :: !params;
  let query = match List.rev !params with
    | [] -> ""
    | ps -> "?" ^ String.concat "&" ps
  in
  Printf.sprintf "%s/%s%s" base_url slug query
