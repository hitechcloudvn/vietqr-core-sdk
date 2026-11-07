#include "../include/vietqr.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <ctype.h>

static const vietqr_bank_info_t EMBEDDED_BANKS[] = {
    {"ICB", "970415", "VietinBank", "Ngan hang TMCP Cong thuong Viet Nam"},
    {"VCB", "970436", "Vietcombank", "Ngan hang TMCP Ngoai Thuong Viet Nam"},
    {"BIDV", "970418", "BIDV", "Ngan hang TMCP Dau tu va Phat trien Viet Nam"},
    {"VBA", "970405", "Agribank", "Ngan hang Nong nghiep va Phat trien Nong thon Viet Nam"},
    {"OCB", "970448", "OCB", "Ngan hang TMCP Phuong Dong"},
    {"MB", "970422", "MBBank", "Ngan hang TMCP Quan doi"},
    {"TCB", "970407", "Techcombank", "Ngan hang TMCP Ky thuong Viet Nam"},
    {"ACB", "970416", "ACB", "Ngan hang TMCP A Chau"},
    {"VPB", "970432", "VPBank", "Ngan hang TMCP Viet Nam Thinh Vuong"},
    {"TPB", "970423", "TPBank", "Ngan hang TMCP Tien Phong"},
    {"STB", "970403", "Sacombank", "Ngan hang TMCP Sai Gon Thuong Tin"},
    {"HDB", "970437", "HDBank", "Ngan hang TMCP Phat trien TP.HCM"},
    {"VCCB", "970454", "VietCapitalBank", "Ngan hang TMCP Ban Viet"},
    {"SCB", "970429", "SCB", "Ngan hang TMCP Sai Gon"},
    {"VIB", "970441", "VIB", "Ngan hang TMCP Quoc te Viet Nam"},
    {"SHB", "970443", "SHB", "Ngan hang TMCP Sai Gon - Ha Noi"},
    {"EIB", "970431", "Eximbank", "Ngan hang TMCP Xuat Nhap khau Viet Nam"},
    {"MSB", "970426", "MSB", "Ngan hang TMCP Hang Hai"},
    {"CAKE", "546034", "CAKE", "Ngan hang so CAKE by VPBank"},
    {"UBANK", "546035", "Ubank", "Ngan hang so Ubank by VPBank"},
    {"TIMO", "963388", "Timo", "Ngan hang so Timo by Ban Viet Bank"},
    {"VTLMONEY", "971005", "ViettelMoney", "Tong Cong ty Dich vu so Viettel"},
    {"VNPTMONEY", "971011", "VNPTMoney", "Trung tam dich vu tai chinh so VNPT"},
    {"SGICB", "970400", "SaigonBank", "Ngan hang TMCP Sai Gon Cong Thuong"},
    {"BAB", "970409", "BacABank", "Ngan hang TMCP Bac A"},
    {"PVCB", "970412", "PVcomBank", "Ngan hang TMCP Dai Chung Viet Nam"},
    {"NCB", "970419", "NCB", "Ngan hang TMCP Quoc Dan"},
    {"SHBVN", "970424", "ShinhanBank", "Ngan hang TNHH MTV Shinhan Viet Nam"},
    {"ABB", "970425", "ABBANK", "Ngan hang TMCP An Binh"},
    {"VAB", "970427", "VietABank", "Ngan hang TMCP Viet A"},
    {"NAB", "970428", "NamABank", "Ngan hang TMCP Nam A"},
    {"PGB", "970430", "PGBank", "Ngan hang TMCP Thinh vuong va Phat trien"},
    {"VIETBANK", "970433", "VietBank", "Ngan hang TMCP Viet Nam Thuong Tin"},
    {"BVB", "970438", "BaoVietBank", "Ngan hang TMCP Bao Viet"},
    {"SEAB", "970440", "SeABank", "Ngan hang TMCP Dong Nam A"},
    {"COOPBANK", "970446", "COOPBANK", "Ngan hang Hop tac xa Viet Nam"},
    {"LPB", "970449", "LPBank", "Ngan hang TMCP Loc Phat Viet Nam"},
    {"KLB", "970452", "KienLongBank", "Ngan hang TMCP Kien Long"},
    {"KBANK", "668888", "KBank", "Ngan hang Dai chung TNHH Kasikornbank"},
    {"MOMO", "971025", "MoMo", "Vi dien tu MoMo"},
    {"ZALOPAY", "971101", "ZaloPay", "Vi dien tu ZaloPay"}
};

static const size_t EMBEDDED_BANKS_COUNT = sizeof(EMBEDDED_BANKS) / sizeof(EMBEDDED_BANKS[0]);

uint16_t vietqr_crc16(const uint8_t* data, size_t length) {
    uint16_t crc = 0xFFFF;
    for (size_t i = 0; i < length; i++) {
        crc ^= ((uint16_t)data[i]) << 8;
        for (int b = 0; b < 8; b++) {
            if (crc & 0x8000) {
                crc = (crc << 1) ^ 0x1021;
            } else {
                crc <<= 1;
            }
        }
    }
    return crc;
}

void vietqr_crc16_hex(const char* data, char output[5]) {
    if (!data || !output) return;
    uint16_t crc = vietqr_crc16((const uint8_t*)data, strlen(data));
    snprintf(output, 5, "%04X", crc);
}

size_t vietqr_strip_accents(const char* input, char* output, size_t max_out) {
    if (!input || !output || max_out == 0) return 0;
    size_t in_len = strlen(input);
    size_t out_idx = 0;

    for (size_t i = 0; i < in_len && out_idx + 1 < max_out; ) {
        unsigned char c = (unsigned char)input[i];
        if (c < 0x80) {
            output[out_idx++] = (char)c;
            i++;
            continue;
        }

        // Multi-byte UTF-8 character
        uint32_t cp = 0;
        int bytes = 0;
        if ((c & 0xE0) == 0xC0 && i + 1 < in_len) {
            cp = ((c & 0x1F) << 6) | ((unsigned char)input[i+1] & 0x3F);
            bytes = 2;
        } else if ((c & 0xF0) == 0xE0 && i + 2 < in_len) {
            cp = ((c & 0x0F) << 12) | (((unsigned char)input[i+1] & 0x3F) << 6) | ((unsigned char)input[i+2] & 0x3F);
            bytes = 3;
        } else if ((c & 0xF8) == 0xF0 && i + 3 < in_len) {
            cp = ((c & 0x07) << 18) | (((unsigned char)input[i+1] & 0x3F) << 12) | (((unsigned char)input[i+2] & 0x3F) << 6) | ((unsigned char)input[i+3] & 0x3F);
            bytes = 4;
        } else {
            i++;
            continue;
        }

        char mapped = '?';
        switch (cp) {
            case 0x00E0: case 0x00E1: case 0x00E2: case 0x00E3: case 0x0103:
            case 0x1EA1: case 0x1EA3: case 0x1EA5: case 0x1EA7: case 0x1EA9:
            case 0x1EAB: case 0x1EAD: case 0x1EAF: case 0x1EB1: case 0x1EB3:
            case 0x1EB5: case 0x1EB7: mapped = 'a'; break;

            case 0x00C0: case 0x00C1: case 0x00C2: case 0x00C3: case 0x0102:
            case 0x1EA0: case 0x1EA2: case 0x1EA4: case 0x1EA6: case 0x1EA8:
            case 0x1EAA: case 0x1EAC: case 0x1EAE: case 0x1EB0: case 0x1EB2:
            case 0x1EB4: case 0x1EB6: mapped = 'A'; break;

            case 0x0111: mapped = 'd'; break;
            case 0x0110: mapped = 'D'; break;

            case 0x00E8: case 0x00E9: case 0x00EA: case 0x1EB9: case 0x1EBB:
            case 0x1EBD: case 0x1EBF: case 0x1EC1: case 0x1EC3: case 0x1EC5:
            case 0x1EC7: mapped = 'e'; break;

            case 0x00C8: case 0x00C9: case 0x00CA: case 0x1EB8: case 0x1EBA:
            case 0x1EBC: case 0x1EBE: case 0x1EC0: case 0x1EC2: case 0x1EC4:
            case 0x1EC6: mapped = 'E'; break;

            case 0x00EC: case 0x00ED: case 0x0129: case 0x1EC9: case 0x1ECB: mapped = 'i'; break;
            case 0x00CC: case 0x00CD: case 0x0128: case 0x1EC8: case 0x1ECA: mapped = 'I'; break;

            case 0x00F2: case 0x00F3: case 0x00F4: case 0x00F5: case 0x01A1:
            case 0x1ECD: case 0x1ECF: case 0x1ED1: case 0x1ED3: case 0x1ED5:
            case 0x1ED7: case 0x1ED9: case 0x1EDB: case 0x1EDD: case 0x1EDF:
            case 0x1EE1: case 0x1EE3: mapped = 'o'; break;

            case 0x00D2: case 0x00D3: case 0x00D4: case 0x00D5: case 0x01A0:
            case 0x1ECC: case 0x1ECE: case 0x1ED0: case 0x1ED2: case 0x1ED4:
            case 0x1ED6: case 0x1ED8: case 0x1EDA: case 0x1EDC: case 0x1EDE:
            case 0x1EE0: case 0x1EE2: mapped = 'O'; break;

            case 0x00F9: case 0x00FA: case 0x0169: case 0x01B0: case 0x1EE5:
            case 0x1EE7: case 0x1EE9: case 0x1EEB: case 0x1EED: case 0x1EEF:
            case 0x1EF1: mapped = 'u'; break;

            case 0x00D9: case 0x00DA: case 0x0168: case 0x01AF: case 0x1EE4:
            case 0x1EE6: case 0x1EE8: case 0x1EEA: case 0x1EEC: case 0x1EEE:
            case 0x1EF0: mapped = 'U'; break;

            case 0x00FD: case 0x1EF3: case 0x1EF5: case 0x1EF7: case 0x1EF9: mapped = 'y'; break;
            case 0x00DD: case 0x1EF2: case 0x1EF4: case 0x1EF6: case 0x1EF8: mapped = 'Y'; break;
            default: mapped = ' '; break;
        }

        output[out_idx++] = mapped;
        i += bytes;
    }

    output[out_idx] = '\0';
    return out_idx;
}

const char* vietqr_normalize_bank_bin(const char* bank_code_or_bin) {
    if (!bank_code_or_bin) return "";
    for (size_t i = 0; i < EMBEDDED_BANKS_COUNT; i++) {
        if (strcasecmp(bank_code_or_bin, EMBEDDED_BANKS[i].bin) == 0 ||
            strcasecmp(bank_code_or_bin, EMBEDDED_BANKS[i].code) == 0 ||
            strcasecmp(bank_code_or_bin, EMBEDDED_BANKS[i].short_name) == 0) {
            return EMBEDDED_BANKS[i].bin;
        }
    }
    return bank_code_or_bin;
}

static void append_tlv(char* buf, size_t* pos, size_t max_len, const char* tag, const char* value) {
    if (!value || strlen(value) == 0) return;
    size_t val_len = strlen(value);
    if (*pos + 4 + val_len >= max_len) return;
    *pos += snprintf(buf + *pos, max_len - *pos, "%s%02zu%s", tag, val_len, value);
}

size_t vietqr_build(const vietqr_request_t* req, char* out_buf, size_t max_buf_len) {
    if (!req || !out_buf || max_buf_len < 128) return 0;
    if (!req->bank_bin_or_code || !req->account_number) return 0;

    const char* bin = vietqr_normalize_bank_bin(req->bank_bin_or_code);
    if (strlen(bin) == 0 || strlen(req->account_number) == 0) return 0;

    char acc_clean[64];
    size_t acc_idx = 0;
    for (size_t i = 0; req->account_number[i] && acc_idx + 1 < sizeof(acc_clean); i++) {
        if (isalnum((unsigned char)req->account_number[i])) {
            acc_clean[acc_idx++] = req->account_number[i];
        }
    }
    acc_clean[acc_idx] = '\0';

    // Tag 38 sub-elements
    // 01 00 (BIN) 01 (Account)
    char sub_account_info[128];
    size_t sub_acc_pos = 0;
    append_tlv(sub_account_info, &sub_acc_pos, sizeof(sub_account_info), "00", bin);
    append_tlv(sub_account_info, &sub_acc_pos, sizeof(sub_account_info), "01", acc_clean);

    char tag38_val[256];
    size_t tag38_pos = 0;
    append_tlv(tag38_val, &tag38_pos, sizeof(tag38_val), "00", VIETQR_NAPAS_AID);
    append_tlv(tag38_val, &tag38_pos, sizeof(tag38_val), "01", sub_account_info);
    const char* svc = (req->service_type == VIETQR_SERVICE_TYPE_CARD) ? VIETQR_SERVICE_CARD : VIETQR_SERVICE_ACCOUNT;
    append_tlv(tag38_val, &tag38_pos, sizeof(tag38_val), "02", svc);

    // Build root TLV string
    char root[VIETQR_MAX_PAYLOAD_LEN];
    size_t root_pos = 0;

    // Tag 00: Version
    append_tlv(root, &root_pos, sizeof(root), "00", "01");
    // Tag 01: Initiation method (11: static, 12: dynamic if amount > 0)
    const char* init_method = (req->amount > 0) ? "12" : "11";
    append_tlv(root, &root_pos, sizeof(root), "01", init_method);
    // Tag 38: Beneficiary
    append_tlv(root, &root_pos, sizeof(root), "38", tag38_val);
    // Tag 53: Currency (704: VND)
    append_tlv(root, &root_pos, sizeof(root), "53", VIETQR_DEFAULT_CURRENCY);

    // Tag 54: Amount
    if (req->amount > 0) {
        char amt_str[32];
        snprintf(amt_str, sizeof(amt_str), "%llu", (unsigned long long)req->amount);
        append_tlv(root, &root_pos, sizeof(root), "54", amt_str);
    }

    // Tag 58: Country
    append_tlv(root, &root_pos, sizeof(root), "58", VIETQR_DEFAULT_COUNTRY);

    // Tag 59: Merchant Name (optional, max 25 chars)
    if (req->account_name && strlen(req->account_name) > 0) {
        char clean_name[64];
        vietqr_strip_accents(req->account_name, clean_name, sizeof(clean_name));
        for (size_t i = 0; clean_name[i]; i++) {
            clean_name[i] = (char)toupper((unsigned char)clean_name[i]);
        }
        if (strlen(clean_name) > 25) clean_name[25] = '\0';
        append_tlv(root, &root_pos, sizeof(root), "59", clean_name);
    }

    // Tag 62: Additional Data (Memo / Purpose in Tag 08)
    if (req->memo && strlen(req->memo) > 0) {
        char clean_memo[128];
        vietqr_strip_accents(req->memo, clean_memo, sizeof(clean_memo));
        // Keep alphanumeric, dash, underscore, space
        size_t m_idx = 0;
        char sanitized_memo[128];
        for (size_t i = 0; clean_memo[i] && m_idx + 1 < sizeof(sanitized_memo); i++) {
            char c = clean_memo[i];
            if (isalnum((unsigned char)c) || c == ' ' || c == '-' || c == '_') {
                sanitized_memo[m_idx++] = c;
            }
        }
        sanitized_memo[m_idx] = '\0';
        if (strlen(sanitized_memo) > 50) sanitized_memo[50] = '\0';

        char tag62_val[128];
        size_t tag62_pos = 0;
        append_tlv(tag62_val, &tag62_pos, sizeof(tag62_val), "08", sanitized_memo);
        append_tlv(root, &root_pos, sizeof(root), "62", tag62_val);
    }

    // Tag 63: CRC16 calculation with header "6304"
    if (root_pos + 8 >= sizeof(root)) return 0;
    root_pos += snprintf(root + root_pos, sizeof(root) - root_pos, "6304");

    char crc_hex[5];
    vietqr_crc16_hex(root, crc_hex);
    root_pos += snprintf(root + root_pos, sizeof(root) - root_pos, "%s", crc_hex);

    if (root_pos >= max_buf_len) return 0;
    strncpy(out_buf, root, max_buf_len - 1);
    out_buf[max_buf_len - 1] = '\0';

    return root_pos;
}

bool vietqr_verify_crc(const char* qr_text) {
    if (!qr_text) return false;
    size_t len = strlen(qr_text);
    if (len < 8) return false;

    // Check if ends with Tag 63
    const char* p63 = strstr(qr_text, "6304");
    if (!p63 || (p63 - qr_text + 8) != (ptrdiff_t)len) {
        return false;
    }

    size_t data_len = len - 4;
    char expected_crc[5];
    uint16_t crc = vietqr_crc16((const uint8_t*)qr_text, data_len);
    snprintf(expected_crc, 5, "%04X", crc);

    return (strcasecmp(qr_text + data_len, expected_crc) == 0);
}

size_t vietqr_gen_quicklink(
    const char* base_url,
    const char* bank_bin,
    const char* account_number,
    const char* template_name,
    uint64_t amount,
    const char* memo,
    const char* account_name,
    char* out_url,
    size_t max_url_len
) {
    if (!bank_bin || !account_number || !out_url || max_url_len < 32) return 0;
    const char* base = (base_url && strlen(base_url) > 0) ? base_url : "/image";
    const char* tpl = (template_name && strlen(template_name) > 0) ? template_name : "compact2";
    const char* bin = vietqr_normalize_bank_bin(bank_bin);

    char url[512];
    size_t pos = 0;
    pos += snprintf(url + pos, sizeof(url) - pos, "%s/%s-%s-%s.png", base, bin, account_number, tpl);

    bool has_query = false;
    if (amount > 0) {
        pos += snprintf(url + pos, sizeof(url) - pos, "?amount=%llu", (unsigned long long)amount);
        has_query = true;
    }
    if (memo && strlen(memo) > 0) {
        pos += snprintf(url + pos, sizeof(url) - pos, "%saddInfo=%s", has_query ? "&" : "?", memo);
        has_query = true;
    }
    if (account_name && strlen(account_name) > 0) {
        pos += snprintf(url + pos, sizeof(url) - pos, "%saccountName=%s", has_query ? "&" : "?", account_name);
    }

    if (pos >= max_url_len) return 0;
    strncpy(out_url, url, max_url_len - 1);
    out_url[max_url_len - 1] = '\0';
    return pos;
}

size_t vietqr_gen_deeplink(
    const char* app_id,
    const char* bank_bin,
    const char* account_number,
    uint64_t amount,
    const char* memo,
    const char* account_name,
    bool for_ios,
    char* out_url,
    size_t max_url_len
) {
    (void)account_name;
    if (!app_id || !bank_bin || !account_number || !out_url || max_url_len < 64) return 0;
    const char* bin = vietqr_normalize_bank_bin(bank_bin);

    char url[512];
    if (strcasecmp(app_id, "mb") == 0) {
        if (for_ios) {
            snprintf(url, sizeof(url), "mbbank://transfer?bank=%s&acc=%s&amount=%llu", bin, account_number, (unsigned long long)amount);
        } else {
            snprintf(url, sizeof(url), "intent://#Intent;scheme=mbbank;package=com.mbmobile;end");
        }
    } else if (strcasecmp(app_id, "vcb") == 0) {
        if (for_ios) {
            snprintf(url, sizeof(url), "vietcombankmobile://");
        } else {
            snprintf(url, sizeof(url), "intent://#Intent;scheme=vietcombankmobile;package=com.VCB;end");
        }
    } else if (strcasecmp(app_id, "bidv") == 0) {
        if (for_ios) {
            snprintf(url, sizeof(url), "bidv.smartbanking.partner://payment?bank=%s&acc=%s", bin, account_number);
        } else {
            snprintf(url, sizeof(url), "intent://payment#Intent;scheme=bidv.smartbanking.partner;package=com.vnpay.bidv;end");
        }
    } else if (strcasecmp(app_id, "tcb") == 0) {
        if (for_ios) {
            snprintf(url, sizeof(url), "tcb://");
        } else {
            snprintf(url, sizeof(url), "intent://applink#Intent;scheme=tcb;package=vn.com.techcombank.bb.app;end");
        }
    } else if (strcasecmp(app_id, "icb") == 0) {
        if (for_ios) {
            snprintf(url, sizeof(url), "vietinbankipay://");
        } else {
            snprintf(url, sizeof(url), "intent://#Intent;scheme=vietinbankipay;package=com.vietinbank.ipay;end");
        }
    } else {
        // Universal fallback intent / web pay hub
        snprintf(url, sizeof(url), "/qr/pay?app=%s&ba=%s@%s&am=%llu&tn=%s", app_id, account_number, bin, (unsigned long long)amount, memo ? memo : "");
    }

    size_t len = strlen(url);
    if (len >= max_url_len) return 0;
    strncpy(out_url, url, max_url_len - 1);
    out_url[max_url_len - 1] = '\0';
    return len;
}

size_t vietqr_get_banks_count(void) {
    return EMBEDDED_BANKS_COUNT;
}

const vietqr_bank_info_t* vietqr_get_bank_by_index(size_t index) {
    if (index >= EMBEDDED_BANKS_COUNT) return NULL;
    return &EMBEDDED_BANKS[index];
}

const vietqr_bank_info_t* vietqr_find_bank(const char* code_or_bin) {
    if (!code_or_bin) return NULL;
    for (size_t i = 0; i < EMBEDDED_BANKS_COUNT; i++) {
        if (strcasecmp(code_or_bin, EMBEDDED_BANKS[i].bin) == 0 ||
            strcasecmp(code_or_bin, EMBEDDED_BANKS[i].code) == 0 ||
            strcasecmp(code_or_bin, EMBEDDED_BANKS[i].short_name) == 0) {
            return &EMBEDDED_BANKS[i];
        }
    }
    return NULL;
}
