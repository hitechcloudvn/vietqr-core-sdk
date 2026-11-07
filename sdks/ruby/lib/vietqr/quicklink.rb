# frozen_string_literal: true

require "cgi"
require_relative "emvco"

module VietQR
  class QuickLink
    attr_accessor :bank, :account, :amount, :memo, :account_name, :template, :domain, :scheme

    def initialize(bank, account)
      @bank = bank
      @account = account
      @amount = 0
      @memo = ""
      @account_name = ""
      @template = "compact2"
      @format = "png"
      @domain = "localhost:8080"
      @scheme = "https"
    end

    def with_format(fmt)
      @format = fmt.to_s.downcase == "svg" ? "svg" : "png"
      self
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

    def with_template(tmpl)
      @template = tmpl.to_s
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

    def build
      clean_acc = EMVCo.sanitize_account(@account)
      clean_dom = @domain.sub(%r{/+$}, "")
      ext = @format == "svg" ? ".svg" : ".png"
      slug = "#{@bank}-#{clean_acc}-#{@template}#{ext}"

      params = []
      params << "amount=#{@amount}" if @amount.positive?
      params << "addInfo=#{CGI.escape(EMVCo.sanitize_memo(@memo))}" unless @memo.empty?
      params << "accountName=#{CGI.escape(EMVCo.sanitize_name(@account_name))}" unless @account_name.empty?

      query = params.empty? ? "" : "?#{params.join('&')}"
      "#{@scheme}://#{clean_dom}/image/#{slug}#{query}"
    end

    def build_svg
      with_format("svg").build
    end

    def build_png
      with_format("png").build
    end
  end
end
