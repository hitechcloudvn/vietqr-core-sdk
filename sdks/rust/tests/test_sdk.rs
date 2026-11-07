use vietqr::{build_payload, find_bank, generate_quicklink, verify_crc, VietQrRequest};

#[test]
fn test_generate_and_verify() {
    let req = VietQrRequest::new("970422", "0352350917")
        .amount(50000)
        .memo("TEST RUST SDK")
        .account_name("NGUYEN VAN A");

    let payload = build_payload(&req).expect("Payload generation failed");
    assert!(verify_crc(&payload));
    assert!(payload.contains("970422"));
    assert!(payload.contains("0352350917"));
    assert!(payload.contains("50000"));
}

#[test]
fn test_bank_lookup() {
    let mb = find_bank("MB").expect("MB bank not found");
    assert_eq!(mb.bin, "970422");
}

#[test]
fn test_quicklink() {
    let ql = generate_quicklink(None, "VCB", "001100223344", Some("compact2"), 100000, Some("Coffee"), None);
    assert!(ql.contains("970436-001100223344-compact2.png"));
}
