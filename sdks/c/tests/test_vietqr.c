#include "../include/vietqr.h"
#include <stdio.h>
#include <string.h>
#include <assert.h>

int main(void) {
    printf("[VietQR C SDK] Running tests...\n");

    // 1. Test CRC16
    const char* sample_data = "00020101021238530010A0000007270123000697041601092576788590208QRIBFTTA5303704540410005802VN62150811Chuyen tien6304";
    char crc[5];
    vietqr_crc16_hex(sample_data, crc);
    assert(strcmp(crc, "BBB8") == 0);
    printf("  ✓ CRC16 calculated: %s (expected BBB8)\n", crc);

    // 2. Test CRC verification
    const char* valid_qr = "00020101021238530010A0000007270123000697041601092576788590208QRIBFTTA5303704540410005802VN62150811Chuyen tien6304BBB8";
    assert(vietqr_verify_crc(valid_qr) == true);
    assert(vietqr_verify_crc("00020101021238530010A00000072763040000") == false);
    printf("  ✓ CRC verification passed\n");

    // 3. Test VietQR Build
    vietqr_request_t req;
    memset(&req, 0, sizeof(req));
    req.bank_bin_or_code = "MB";
    req.account_number = "0352350917";
    req.amount = 50000;
    req.memo = "Ung ho phat trien";
    req.account_name = "Nguyen Van A";
    req.service_type = VIETQR_SERVICE_TYPE_ACCOUNT;

    char payload[VIETQR_MAX_PAYLOAD_LEN];
    size_t len = vietqr_build(&req, payload, sizeof(payload));
    assert(len > 0);
    assert(vietqr_verify_crc(payload) == true);
    assert(strstr(payload, "970422") != NULL); // MB BIN
    assert(strstr(payload, "0352350917") != NULL);
    assert(strstr(payload, "50000") != NULL);
    printf("  ✓ VietQR payload generated successfully: %s\n", payload);

    // 4. Test QuickLink generator
    char ql[512];
    size_t ql_len = vietqr_gen_quicklink(NULL, "VCB", "123456789", "compact2", 100000, "Dong hoc phi", "TRAN VAN B", ql, sizeof(ql));
    assert(ql_len > 0);
    assert(strstr(ql, "970436-123456789-compact2.png") != NULL);
    printf("  ✓ Quicklink generated: %s\n", ql);

    // 5. Test Bank catalog lookup
    const vietqr_bank_info_t* bank = vietqr_find_bank("TCB");
    assert(bank != NULL);
    assert(strcmp(bank->bin, "970407") == 0);
    printf("  ✓ Bank lookup TCB -> BIN %s (%s)\n", bank->bin, bank->short_name);

    printf("[VietQR C SDK] All tests passed!\n");
    return 0;
}
