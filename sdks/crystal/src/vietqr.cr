require "uri"

module VietQR
  def self.crc16(str : String) : UInt16
    crc = 0xFFFF_u16
    str.each_byte do |b|
      crc ^= (b.to_u16 << 8)
      8.times do
        if (crc & 0x8000_u16) != 0
          crc = ((crc << 1) ^ 0x1021_u16) & 0xFFFF_u16
        else
          crc = (crc << 1) & 0xFFFF_u16
        end
      end
    end
    crc
  end

  def self.quicklink(bank_bin : String, account : String, template = "compact2", amount = 0, memo = "", base_url = "/image", format = "png") : String
    ext = format.downcase == "svg" ? ".svg" : ".png"
    slug = "#{bank_bin}-#{account}-#{template}#{ext}"
    base = base_url.rchop('/')
    params = [] of String
    params << "amount=#{amount}" if amount > 0
    params << "addInfo=#{URI.encode_www_form(memo)}" unless memo.empty?
    query = params.empty? ? "" : "?#{params.join('&')}"
    "#{base}/#{slug}#{query}"
  end
end
