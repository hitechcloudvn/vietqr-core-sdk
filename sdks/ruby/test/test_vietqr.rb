# frozen_string_literal: true

require "minitest/autorun"
require_relative "../lib/vietqr"

class TestVietQR < Minitest::Test
  def test_generate_and_crc
    qr = VietQR.new("970436", "1234567890")
               .with_amount(100_000)
               .with_memo("Don hang 100")
               .with_account_name("NGUYEN VAN A")
               .build

    assert VietQR::EMVCo.verify_crc(qr)
    assert_includes qr, "970436"
    assert_includes qr, "1234567890"
    assert_includes qr, "100000"
  end

  def test_vnpay_qr
    vnpay = VietQR::VNPayQR.new(
      merchant_id: "0108799042",
      merchant_name: "MYPHAMHER",
      store: "MY PHAM HER",
      terminal: "MPHER01"
    ).build

    assert VietQR::EMVCo.verify_crc(vnpay)
    assert_includes vnpay, "A000000775"
  end

  def test_quicklink
    link = VietQR::QuickLink.new("970436", "1234567890")
                            .with_domain("qr.yourdomain.com")
                            .with_amount(50_000)
                            .with_template("compact2")
                            .build

    assert link.start_with?("https://qr.yourdomain.com/image/970436-1234567890-compact2.png")
  end
end
