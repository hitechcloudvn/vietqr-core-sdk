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

    let svg = vietqr::generate_quicklink_svg(None, "VCB", "001100223344", Some("compact2"), 100000, Some("Coffee"), None);
    assert!(svg.contains("970436-001100223344-compact2.svg"));
}

#[test]
fn test_vnpay_gateway() {
    let gw = vietqr::VNPayGateway::new("TESTTMN", "SECRETKEY123456", true);
    let url = gw.build_payment_url(
        100000,
        "Order 123",
        "DH123",
        "127.0.0.1",
        "https://site.vn/cb",
        "20260408120000",
        Some("NCB"),
        None,
        None,
    ).expect("Failed to build VNPay URL");

    assert!(url.contains("vnp_Amount=10000000"));
    assert!(url.contains("vnp_SecureHash="));
}

#[test]
fn test_card_transfer_and_decode() {
    let req = VietQrRequest::new("970436", "9704360012345678")
        .amount(250000)
        .memo("CARD PAYMENT")
        .account_name("TRAN VAN B")
        .service_type(vietqr::ServiceType::Card);

    let payload = build_payload(&req).expect("Payload generation failed");
    assert!(verify_crc(&payload));
    assert!(payload.contains("QRIBFTTC"));

    let decoded = vietqr::decode_payload(&payload);
    assert!(decoded.is_valid);
    assert_eq!(decoded.bin.as_deref(), Some("970436"));
    assert_eq!(decoded.account.as_deref(), Some("9704360012345678"));
    assert_eq!(decoded.amount, Some(250000));
    assert_eq!(decoded.service_type.as_deref(), Some("QRIBFTTC"));
    assert_eq!(decoded.memo.as_deref(), Some("CARD PAYMENT"));
}
