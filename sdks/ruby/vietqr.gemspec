# frozen_string_literal: true

Gem::Specification.new do |spec|
  spec.name          = "vietqr"
  spec.version       = "1.0.0"
  spec.authors       = ["VietQR Core SDK Contributors"]
  spec.email         = ["dev@vietqr.io"]

  spec.summary       = "Enterprise VietQR & VNPay-QR SDK for Ruby with Deeplinks and QuickLinks"
  spec.description   = "Polyglot, zero 3rd-party dependencies VietQR EMVCo generator and parser for Ruby."
  spec.homepage      = "https://github.com/hitechcloud-vietnam/vietqr-core-sdk"
  spec.license       = "MIT"
  spec.required_ruby_version = ">= 2.7.0"

  spec.files         = Dir["lib/**/*.rb", "LICENSE", "README.md"]
  spec.require_paths = ["lib"]
end
