#ifndef VIETQR_HPP
#define VIETQR_HPP

#include <string>
#include <vector>
#include <optional>
#include <cstdint>
#include <sstream>
#include <iomanip>
#include <algorithm>
#include "../../c/include/vietqr.h"

namespace vietqr {

enum class ServiceType {
    Account = VIETQR_SERVICE_TYPE_ACCOUNT,
    Card = VIETQR_SERVICE_TYPE_CARD
};

struct BankInfo {
    std::string code;
    std::string bin;
    std::string shortName;
    std::string name;
};

class VietQR {
private:
    std::string m_bank;
    std::string m_account;
    uint64_t m_amount{0};
    std::string m_memo;
    std::string m_accountName;
    ServiceType m_serviceType{ServiceType::Account};

public:
    VietQR() = default;

    VietQR& bank(std::string bankCodeOrBin) {
        m_bank = std::move(bankCodeOrBin);
        return *this;
    }

    VietQR& account(std::string accountNumber) {
        m_account = std::move(accountNumber);
        return *this;
    }

    VietQR& amount(uint64_t amt) {
        m_amount = amt;
        return *this;
    }

    VietQR& memo(std::string text) {
        m_memo = std::move(text);
        return *this;
    }

    VietQR& accountName(std::string name) {
        m_accountName = std::move(name);
        return *this;
    }

    VietQR& serviceType(ServiceType st) {
        m_serviceType = st;
        return *this;
    }

    std::string build() const {
        vietqr_request_t req{};
        req.bank_bin_or_code = m_bank.c_str();
        req.account_number = m_account.c_str();
        req.amount = m_amount;
        req.memo = m_memo.empty() ? nullptr : m_memo.c_str();
        req.account_name = m_accountName.empty() ? nullptr : m_accountName.c_str();
        req.service_type = static_cast<vietqr_service_type_t>(m_serviceType);

        char buf[VIETQR_MAX_PAYLOAD_LEN];
        size_t len = vietqr_build(&req, buf, sizeof(buf));
        if (len == 0) return "";
        return std::string(buf, len);
    }

    std::string toQuickLink(const std::string& templateName = "compact2", const std::string& baseUrl = "") const {
        char buf[512];
        const char* b = baseUrl.empty() ? nullptr : baseUrl.c_str();
        size_t len = vietqr_gen_quicklink(
            b,
            m_bank.c_str(),
            m_account.c_str(),
            templateName.c_str(),
            m_amount,
            m_memo.empty() ? nullptr : m_memo.c_str(),
            m_accountName.empty() ? nullptr : m_accountName.c_str(),
            buf,
            sizeof(buf)
        );
        if (len == 0) return "";
        return std::string(buf, len);
    }

    std::string toDeeplink(const std::string& appId, bool forIos = false) const {
        char buf[512];
        size_t len = vietqr_gen_deeplink(
            appId.c_str(),
            m_bank.c_str(),
            m_account.c_str(),
            m_amount,
            m_memo.empty() ? nullptr : m_memo.c_str(),
            m_accountName.empty() ? nullptr : m_accountName.c_str(),
            forIos,
            buf,
            sizeof(buf)
        );
        if (len == 0) return "";
        return std::string(buf, len);
    }

    static bool verifyCRC(const std::string& payload) {
        return vietqr_verify_crc(payload.c_str());
    }

    static std::string calculateCRC16(const std::string& data) {
        char hex[5];
        vietqr_crc16_hex(data.c_str(), hex);
        return std::string(hex);
    }

    static std::optional<BankInfo> findBank(const std::string& codeOrBin) {
        const auto* b = vietqr_find_bank(codeOrBin.c_str());
        if (!b) return std::nullopt;
        return BankInfo{b->code, b->bin, b->short_name, b->name};
    }

    static std::vector<BankInfo> getAllBanks() {
        std::vector<BankInfo> list;
        size_t count = vietqr_get_banks_count();
        list.reserve(count);
        for (size_t i = 0; i < count; ++i) {
            const auto* b = vietqr_get_bank_by_index(i);
            if (b) {
                list.push_back({b->code, b->bin, b->short_name, b->name});
            }
        }
        return list;
    }
};

} // namespace vietqr

#endif // VIETQR_HPP
