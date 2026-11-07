defmodule VietQR do
  use Bitwise

  @napas_aid "A000000727"
  @service_account "QRIBFTTA"

  def crc16(binary) when is_binary(binary) do
    do_crc16(binary, 0xFFFF)
  end

  defp do_crc16(<<>>, crc), do: crc &&& 0xFFFF
  defp do_crc16(<<byte, rest::binary>>, crc) do
    crc = (crc ^^^ (byte <<< 8)) &&& 0xFFFF
    crc = Enum.reduce(1..8, crc, fn _, acc ->
      if (acc &&& 0x8000) != 0 do
        ((acc <<< 1) ^^^ 0x1021) &&& 0xFFFF
      else
        (acc <<< 1) &&& 0xFFFF
      end
    end)
    do_crc16(rest, crc)
  end

  def format_tlv(tag, value) do
    len = byte_size(value)
    "#{tag}#{String.pad_leading(Integer.to_string(len), 2, "0")}#{value}"
  end

  def quicklink(bank_bin, account, opts \\ []) do
    template = Keyword.get(opts, :template, "compact2")
    format = Keyword.get(opts, :format, "png")
    amount = Keyword.get(opts, :amount, 0)
    memo = Keyword.get(opts, :memo, "")
    account_name = Keyword.get(opts, :account_name, "")
    base_url = Keyword.get(opts, :base_url, "/image") |> String.trim_trailing("/")

    ext = if String.downcase(format) == "svg", do: ".svg", else: ".png"
    slug = "#{bank_bin}-#{account}-#{template}#{ext}"

    params = []
    params = if amount > 0, do: ["amount=#{amount}" | params], else: params
    params = if memo != "", do: ["addInfo=#{URI.encode_www_form(memo)}" | params], else: params
    params = if account_name != "", do: ["accountName=#{URI.encode_www_form(account_name)}" | params], else: params

    query = if params != [], do: "?" <> Enum.join(Enum.reverse(params), "&"), else: ""
    "#{base_url}/#{slug}#{query}"
  end
end

defmodule VietQR.VNPay do
  def build_payment_url(tmn_code, hash_secret, amount, order_info, txn_ref, ip_addr, return_url, opts \\ []) do
    test_mode = Keyword.get(opts, :test_mode, true)
    bank_code = Keyword.get(opts, :bank_code, nil)
    base = if test_mode, do: "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html", else: "https://pay.vnpayment.vn/paymentv2/vpcpay.html"

    now = NaiveDateTime.utc_now() |> NaiveDateTime.add(7, :hour)
    create_date = Calendar.strftime(now, "%Y%m%d%H%M%S")

    params = %{
      "vnp_Version" => "2.1.0",
      "vnp_Command" => "pay",
      "vnp_TmnCode" => tmn_code,
      "vnp_Amount" => Integer.to_string(amount * 100),
      "vnp_CurrCode" => "VND",
      "vnp_TxnRef" => txn_ref,
      "vnp_OrderInfo" => order_info,
      "vnp_OrderType" => "other",
      "vnp_Locale" => "vn",
      "vnp_ReturnUrl" => return_url,
      "vnp_IpAddr" => ip_addr,
      "vnp_CreateDate" => create_date
    }

    params = if bank_code, do: Map.put(params, "vnp_BankCode", bank_code), else: params

    sorted_keys = Map.keys(params) |> Enum.sort()
    hash_data = Enum.map_join(sorted_keys, "&", fn k ->
      "#{URI.encode_www_form(k)}=#{URI.encode_www_form(Map.get(params, k))}"
    end)

    secure_hash = :crypto.mac(:hmac, :sha512, hash_secret, hash_data)
                  |> Base.encode16(case: :lower)

    "#{base}?#{hash_data}&vnp_SecureHash=#{secure_hash}"
  end
end
