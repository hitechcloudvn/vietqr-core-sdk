# frozen_string_literal: true

require_relative "emvco"

module VietQR
  class VNPayQR
    attr_accessor :merchant_id, :merchant_name, :store, :terminal, :amount,
                  :bill_number, :mobile_number, :loyalty_number, :reference,
                  :customer_label, :purpose

    def initialize(merchant_id:, merchant_name:, **options)
      @merchant_id = merchant_id
      @merchant_name = merchant_name
      @store = options[:store]
      @terminal = options[:terminal]
      @amount = options[:amount] || 0
      @bill_number = options[:bill_number]
      @mobile_number = options[:mobile_number]
      @loyalty_number = options[:loyalty_number]
      @reference = options[:reference]
      @customer_label = options[:customer_label]
      @purpose = options[:purpose]
    end

    def build
      res = String.new
      res << EMVCo.format_tlv("00", "01")
      res << EMVCo.format_tlv("01", @amount.positive? ? "12" : "11")

      provider = String.new
      provider << EMVCo.format_tlv("00", EMVCo::VNPAY_GUID)
      provider << EMVCo.format_tlv("01", @merchant_id)
      res << EMVCo.format_tlv("26", provider)

      res << EMVCo.format_tlv("53", EMVCo::CURRENCY_VND)
      res << EMVCo.format_tlv("54", @amount.to_s) if @amount.positive?
      res << EMVCo.format_tlv("58", EMVCo::COUNTRY_VN)
      res << EMVCo.format_tlv("59", EMVCo.sanitize_name(@merchant_name)) unless @merchant_name.to_s.empty?

      add_data = String.new
      add_data << EMVCo.format_tlv("01", @bill_number) if @bill_number
      add_data << EMVCo.format_tlv("02", @mobile_number) if @mobile_number
      add_data << EMVCo.format_tlv("03", EMVCo.remove_diacritics(@store)) if @store
      add_data << EMVCo.format_tlv("04", @loyalty_number) if @loyalty_number
      add_data << EMVCo.format_tlv("05", @reference) if @reference
      add_data << EMVCo.format_tlv("06", @customer_label) if @customer_label
      add_data << EMVCo.format_tlv("07", @terminal) if @terminal
      add_data << EMVCo.format_tlv("08", EMVCo.sanitize_memo(@purpose)) if @purpose

      res << EMVCo.format_tlv("62", add_data) unless add_data.empty?

      raw = "#{res}6304"
      crc = EMVCo.generate_crc(raw)
      "#{raw}#{crc}"
    end
  end

  class VNPayGateway
    attr_reader :tmn_code, :hash_secret, :payment_url, :test_mode

    def initialize(tmn_code:, hash_secret:, test_mode: true)
      @tmn_code = tmn_code
      @hash_secret = hash_secret
      @test_mode = test_mode
      @payment_url = test_mode ? "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html" : "https://pay.vnpayment.vn/paymentv2/vpcpay.html"
    end

    def build_payment_url(amount:, order_info:, txn_ref:, ip_addr:, return_url:, bank_code: nil, order_type: "other", locale: "vn")
      require "openssl"
      require "cgi"
      require "time"

      params = {
        "vnp_Version" => "2.1.0",
        "vnp_Command" => "pay",
        "vnp_TmnCode" => @tmn_code,
        "vnp_Amount" => (amount * 100).to_s,
        "vnp_CurrCode" => "VND",
        "vnp_TxnRef" => txn_ref,
        "vnp_OrderInfo" => order_info,
        "vnp_OrderType" => order_type,
        "vnp_Locale" => locale,
        "vnp_ReturnUrl" => return_url,
        "vnp_IpAddr" => ip_addr,
        "vnp_CreateDate" => Time.now.strftime("%Y%m%d%H%M%S")
      }
      params["vnp_BankCode"] = bank_code if bank_code && !bank_code.to_s.strip.empty?

      sorted = params.sort.to_h
      hash_parts = sorted.map { |k, v| "#{CGI.escape(k.to_s)}=#{CGI.escape(v.to_s)}" }
      sign_data = hash_parts.join("&")

      secure_hash = OpenSSL::HMAC.hexdigest("SHA512", @hash_secret, sign_data)
      query = "#{sign_data}&vnp_SecureHash=#{secure_hash}"
      "#{@payment_url}?#{query}"
    end

    def verify_return(params)
      require "openssl"
      require "cgi"

      vnp_hash = params["vnp_SecureHash"]
      return [false, nil] unless vnp_hash && !vnp_hash.empty?

      filtered = params.select do |k, v|
        k.start_with?("vnp_") && k != "vnp_SecureHash" && k != "vnp_SecureHashType" && !v.to_s.empty?
      end

      sorted = filtered.sort.to_h
      hash_parts = sorted.map { |k, v| "#{CGI.escape(k.to_s)}=#{CGI.escape(v.to_s)}" }
      sign_data = hash_parts.join("&")

      calculated = OpenSSL::HMAC.hexdigest("SHA512", @hash_secret, sign_data)
      is_valid = calculated.casecmp(vnp_hash).zero?
      [is_valid, params["vnp_ResponseCode"]]
    end
  end
end
