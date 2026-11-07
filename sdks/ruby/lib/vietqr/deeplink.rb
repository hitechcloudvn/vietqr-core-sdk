# frozen_string_literal: true

require "cgi"
require_relative "emvco"

module VietQR
  class Deeplink
    attr_accessor :bank, :account, :amount, :memo, :account_name, :domain, :scheme

    def initialize(bank, account)
      @bank = bank
      @account = account
      @amount = 0
      @memo = ""
      @account_name = ""
      @domain = "localhost:8080"
      @scheme = "https"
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

    def with_domain(dom)
      @domain = dom.to_s
      self
    end

    def with_scheme(sch)
      @scheme = sch.to_s
      self
    end

    def build_web_hub
      clean_acc = EMVCo.sanitize_account(@account)
      params = [
        "bin=#{CGI.escape(@bank)}",
        "acc=#{CGI.escape(clean_acc)}"
      ]
      params << "amount=#{@amount}" if @amount.positive?
      params << "desc=#{CGI.escape(EMVCo.sanitize_memo(@memo))}" unless @memo.empty?
      params << "name=#{CGI.escape(EMVCo.sanitize_name(@account_name))}" unless @account_name.empty?

      clean_dom = @domain.sub(%r{/+$}, "")
      "#{@scheme}://#{clean_dom}/qr/pay?#{params.join('&')}"
    end
  end
end
