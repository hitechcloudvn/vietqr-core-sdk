/**
 * VietQR Core SDK - C99 API Header
 * Standard EMVCo / NAPAS 247 Specification compliant
 * Cross-platform: Windows, Linux, macOS (x86, x64, ARM, ARM64)
 */

#ifndef VIETQR_H
#define VIETQR_H

#include <stddef.h>
#include <stdint.h>
#include <stdbool.h>

#ifdef __cplusplus
extern "C" {
#endif

#if defined(_WIN32) || defined(__CYGWIN__)
  #ifdef VIETQR_BUILD_DLL
    #define VIETQR_API __declspec(dllexport)
  #elif defined(VIETQR_SHARED)
    #define VIETQR_API __declspec(dllimport)
  #else
    #define VIETQR_API
  #endif
#else
  #if __GNUC__ >= 4
    #define VIETQR_API __attribute__((visibility("default")))
  #else
    #define VIETQR_API
  #endif
#endif

#define VIETQR_MAX_PAYLOAD_LEN 1024
#define VIETQR_DEFAULT_CURRENCY "704" // VND
#define VIETQR_DEFAULT_COUNTRY "VN"
#define VIETQR_NAPAS_AID "A000000727"
#define VIETQR_SERVICE_ACCOUNT "QRIBFTTA"
#define VIETQR_SERVICE_CARD "QRIBFTTC"

typedef enum {
    VIETQR_SERVICE_TYPE_ACCOUNT = 0,
    VIETQR_SERVICE_TYPE_CARD = 1
} vietqr_service_type_t;

typedef enum {
    VIETQR_TYPE_STATIC = 11,
    VIETQR_TYPE_DYNAMIC = 12
} vietqr_init_type_t;

typedef struct {
    const char* bank_bin_or_code; // e.g. "970422" or "MB"
    const char* account_number;   // e.g. "0352350917"
    uint64_t amount;              // 0 for static/no amount, > 0 for dynamic
    const char* memo;             // Payment description/order info
    const char* account_name;     // Beneficiary name (optional)
    vietqr_service_type_t service_type; // Account or Card
} vietqr_request_t;

typedef struct {
    char payload[VIETQR_MAX_PAYLOAD_LEN];
    char bank_bin[16];
    char account_number[64];
    uint64_t amount;
    char memo[128];
    char account_name[128];
    char crc16[8];
    bool is_valid;
} vietqr_parsed_t;

typedef struct {
    const char* code;
    const char* bin;
    const char* short_name;
    const char* name;
} vietqr_bank_info_t;

/**
 * Calculates 16-bit CRC-CCITT (polynomial 0x1021, init 0xFFFF).
 */
VIETQR_API uint16_t vietqr_crc16(const uint8_t* data, size_t length);

/**
 * Calculates 16-bit CRC-CCITT and formats as 4-character uppercase hex string.
 */
VIETQR_API void vietqr_crc16_hex(const char* data, char output[5]);

/**
 * Strips Vietnamese accents from UTF-8 string and converts to safe ASCII.
 */
VIETQR_API size_t vietqr_strip_accents(const char* input, char* output, size_t max_out);

/**
 * Normalizes bank code or BIN (e.g. "VCB" -> "970436"). Returns 6-digit BIN or input if not found.
 */
VIETQR_API const char* vietqr_normalize_bank_bin(const char* bank_code_or_bin);

/**
 * Builds an EMVCo VietQR string compliant with NAPAS 247 specification.
 * Returns length of generated string, or 0 on error.
 */
VIETQR_API size_t vietqr_build(const vietqr_request_t* req, char* out_buf, size_t max_buf_len);

/**
 * Verifies if a given QR text has a valid CRC16 according to EMVCo specification.
 */
VIETQR_API bool vietqr_verify_crc(const char* qr_text);

/**
 * Generates a QuickLink image URL (e.g. for image tags or link-based rendering).
 */
VIETQR_API size_t vietqr_gen_quicklink(
    const char* base_url, // NULL for default "/image"
    const char* bank_bin,
    const char* account_number,
    const char* template_name, // e.g. "compact2", "qr_only"
    uint64_t amount,
    const char* memo,
    const char* account_name,
    char* out_url,
    size_t max_url_len
);

/**
 * Generates a bank application Deeplink URL for launching banking apps on mobile.
 */
VIETQR_API size_t vietqr_gen_deeplink(
    const char* app_id, // e.g. "mb", "vcb", "tcb", "bidv", "tpb"
    const char* bank_bin,
    const char* account_number,
    uint64_t amount,
    const char* memo,
    const char* account_name,
    bool for_ios,
    char* out_url,
    size_t max_url_len
);

/**
 * Retrieves the count of recognized banks in the embedded catalog.
 */
VIETQR_API size_t vietqr_get_banks_count(void);

/**
 * Retrieves bank information by index.
 */
VIETQR_API const vietqr_bank_info_t* vietqr_get_bank_by_index(size_t index);

/**
 * Looks up bank information by code or BIN.
 */
VIETQR_API const vietqr_bank_info_t* vietqr_find_bank(const char* code_or_bin);

#ifdef __cplusplus
}
#endif

#endif // VIETQR_H
