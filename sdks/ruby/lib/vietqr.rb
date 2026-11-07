# frozen_string_literal: true

require_relative "vietqr/emvco"
require_relative "vietqr/vnpay"
require_relative "vietqr/deeplink"
require_relative "vietqr/quicklink"
require_relative "vietqr/banks"

module VietQR
  class Generator
    attr_accessor :bank, :account, :amount, :memo, :account_name, :service, :init_method

    def initialize(bank, account)
      @bank = bank
      @account = account
      @amount = 0
      @memo = ""
      @account_name = ""
      @service = EMVCo::SERVICE_ACCOUNT
      @init_method = nil
    end

    def with_amount(amt)
      @amount = amt.to_i
      self
    end

    def with_memo(note)
      @memo = note.to_s
      self
    end

    def with_account_name(name)
      @account_name = name.to_s
      self
    end

    def with_service(srv)
      @service = srv.to_s
      self
    end

    def with_init_method(method)
      @init_method = method.to_s
      self
    end

    def build
      res = String.new

      # 00: Version
      res << EMVCo.format_tlv("00", "01")

      # 01: Initiation method
      method = @init_method || (@amount.positive? ? "12" : "11")
      res << EMVCo.format_tlv("01", method)

      # 38: VietQR Merchant Account Info
      consumer = String.new
      consumer << EMVCo.format_tlv("00", @bank)
      consumer << EMVCo.format_tlv("01", EMVCo.sanitize_account(@account))

      provider = String.new
      provider << EMVCo.format_tlv("00", EMVCo::NAPAS_GUID)
      provider << EMVCo.format_tlv("01", consumer)
      provider << EMVCo.format_tlv("02", @service)

      res << EMVCo.format_tlv("38", provider)

      # 53: Currency (704 = VND)
      res << EMVCo.format_tlv("53", EMVCo::CURRENCY_VND)

      # 54: Amount
      res << EMVCo.format_tlv("54", @amount.to_s) if @amount.positive?

      # 58: Country Code
      res << EMVCo.format_tlv("58", EMVCo::COUNTRY_VN)

      # 59: Merchant Name
      res << EMVCo.format_tlv("59", EMVCo.sanitize_name(@account_name)) unless @account_name.empty?

      # 62: Additional Data (08 = Purpose/Memo)
      unless @memo.empty?
        clean_memo = EMVCo.sanitize_memo(@memo)
        res << EMVCo.format_tlv("62", EMVCo.format_tlv("08", clean_memo))
      end

      # 63: CRC prefix
      raw = "#{res}6304"
      crc = EMVCo.generate_crc(raw)
      "#{raw}#{crc}"
    end
  end

  def self.new(bank, account)
    Generator.new(bank, account)
  end

  def self.momo(account_number, amount: 0)
    Generator.new("971025", account_number).with_amount(amount)
  end

  def self.zalopay(account_number, amount: 0)
    Generator.new("970454", account_number).with_amount(amount)
  end
end
