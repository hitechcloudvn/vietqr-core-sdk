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
end
