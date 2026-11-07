#include "../include/vietqr.hpp"
#include <iostream>
#include <cassert>

int main() {
    std::cout << "[VietQR C++ SDK] Running tests..." << std::endl;

    auto qr = vietqr::VietQR()
        .bank("TPB")
        .account("69238686888")
        .amount(150000)
        .memo("THANH TOAN DON HANG 99")
        .accountName("PHAM THANH NAM");

    std::string payload = qr.build();
    assert(!payload.empty());
    assert(vietqr::VietQR::verifyCRC(payload));
    assert(payload.find("970423") != std::string::npos);
    assert(payload.find("69238686888") != std::string::npos);
    assert(payload.find("150000") != std::string::npos);
    std::cout << "  ✓ Payload generated: " << payload << std::endl;

    std::string quickLink = qr.toQuickLink("compact2");
    assert(!quickLink.empty());
    assert(quickLink.find("970423-69238686888-compact2.png") != std::string::npos);
    std::cout << "  ✓ QuickLink: " << quickLink << std::endl;

    auto bank = vietqr::VietQR::findBank("MB");
    assert(bank.has_value());
    assert(bank->bin == "970422");
    std::cout << "  ✓ Bank lookup: " << bank->shortName << " -> " << bank->bin << std::endl;

    std::cout << "[VietQR C++ SDK] All tests passed!" << std::endl;
    return 0;
}
