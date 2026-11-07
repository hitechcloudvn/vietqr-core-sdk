# frozen_string_literal: true

module VietQR
  module EMVCo
    NAPAS_GUID = "A000000727"
    VNPAY_GUID = "A000000775"
    CURRENCY_VND = "704"
    COUNTRY_VN = "VN"
    SERVICE_ACCOUNT = "QRIBFTTA"
    SERVICE_CARD = "QRIBFTTC"

    module_function

    def crc16(input)
      crc = 0xFFFF
      input.each_byte do |b|
        crc ^= (b & 0xFF) << 8
        8.times do
          if (crc & 0x8000) != 0
            crc = ((crc << 1) ^ 0x1021) & 0xFFFF
          else
            crc = (crc << 1) & 0xFFFF
          end
        end
      end
      crc & 0xFFFF
    end

    def generate_crc(content)
      sprintf("%04X", crc16(content))
    end

    def verify_crc(payload)
      return false if payload.nil? || payload.length < 8

      prefix = payload[0...-4]
      expected = payload[-4..].upcase
      generate_crc(prefix) == expected
    end

    def format_tlv(tag, value)
      return "" if value.nil? || value.to_s.empty?

      val = value.to_s
      len = sprintf("%02d", val.bytesize)
      "#{tag}#{len}#{val}"
    end

    def remove_diacritics(text)
      s = text.to_s.dup
      s.gsub!(/[đĐ]/, "đ" => "d", "Đ" => "D")
      # Unicode decomposition
      decomposed = s.unicode_normalize(:nfd)
      decomposed.gsub(/\p{M}/, "")
    end

    def sanitize_account(account)
      account.to_s.gsub(/[^a-zA-Z0-9]/, "")
    end

    def sanitize_memo(memo)
      clean = remove_diacritics(memo.to_s.strip).gsub(/[^a-zA-Z0-9 \-_.]/, "")
      clean.length > 50 ? clean[0...50] : clean
    end

    def sanitize_name(name)
      clean = remove_diacritics(name.to_s.strip).upcase.gsub(/[^A-Z0-9 ]/, "")
      clean.length > 25 ? clean[0...25] : clean
    end
  end
end
