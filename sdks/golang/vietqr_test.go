package vietqr

import (
	"strings"
	"testing"
)

func TestBuildAndVerify(t *testing.T) {
	req := VietQrRequest{
		BankBinOrCode: "970422",
		AccountNumber: "0352350917",
		Amount:        50000,
		Memo:          "Thanh toan don hang 123",
		AccountName:   "Nguyen Van A",
		ServiceType:   ServiceTypeAccount,
	}

	payload, err := Build(req)
	if err != nil {
		t.Fatalf("Build failed: %v", err)
	}

	if !VerifyCRC(payload) {
		t.Fatalf("CRC validation failed for payload: %s", payload)
	}

	if !strings.Contains(payload, "970422") {
		t.Errorf("Payload does not contain BIN 970422")
	}
	if !strings.Contains(payload, "0352350917") {
		t.Errorf("Payload does not contain account 0352350917")
	}
}

func TestBankCatalog(t *testing.T) {
	b := FindBank("VCB")
	if b == nil {
		t.Fatalf("Expected to find bank VCB")
	}
	if b.BIN != "970436" {
		t.Errorf("Expected BIN 970436, got %s", b.BIN)
	}
	if !strings.HasPrefix(b.Logo, "/assets/banks/") {
		t.Errorf("Expected local logo path, got %s", b.Logo)
	}
}

func TestQuickLinkLocal(t *testing.T) {
	link := GenerateQuickLink("https://qr.mydomain.vn", "MB", "0352350917", "compact2", 50000, "Cafe", "")
	expected := "https://qr.mydomain.vn/970422-0352350917-compact2.png?amount=50000&addInfo=Cafe"
	if link != expected {
		t.Errorf("Expected %s, got %s", expected, link)
	}

	svgLink := GenerateQuickLinkSvg("https://qr.mydomain.vn", "MB", "0352350917", "compact2", 50000, "Cafe", "")
	expectedSvg := "https://qr.mydomain.vn/970422-0352350917-compact2.svg?amount=50000&addInfo=Cafe"
	if svgLink != expectedSvg {
		t.Errorf("Expected %s, got %s", expectedSvg, svgLink)
	}
}

func TestVNPayGateway(t *testing.T) {
	cfg := NewVNPayConfig("TESTMN01", "SECRET1234567890", true)
	url := cfg.BuildPaymentURL(100000, "Don hang 101", "DH101", "127.0.0.1", "https://site.vn/cb", "NCB", "other", "vn")
	if !strings.Contains(url, "vnp_Amount=10000000") {
		t.Errorf("Expected multiplied amount in URL: %s", url)
	}
	if !strings.Contains(url, "vnp_SecureHash=") {
		t.Errorf("Expected signature in URL: %s", url)
	}
}
func TestHTTPHandler(t *testing.T) {
	handler := NewHTTPHandler(HandlerOptions{
		DefaultBank:    "970422",
		DefaultAccount: "0352350917",
		GatewayURL:     "https://qr.test.vn",
	})
	if handler == nil {
		t.Fatalf("Expected non-nil handler")
	}
}

func TestCardAndDecode(t *testing.T) {
	payload, err := Build(VietQrRequest{
		BankBinOrCode: "VCB",
		AccountNumber: "9704360012345678",
		Amount:        250000,
		Memo:          "Card Transfer",
		AccountName:   "Nguyen Van B",
		ServiceType:   ServiceTypeCard,
	})
	if err != nil {
		t.Fatalf("Build failed: %v", err)
	}
	if !VerifyCRC(payload) {
		t.Fatalf("CRC validation failed")
	}
	if !strings.Contains(payload, ServiceCard) {
		t.Fatalf("Expected %s in payload", ServiceCard)
	}

	decoded := DecodePayload(payload)
	if !decoded.IsValid {
		t.Fatalf("Expected decoded to be valid")
	}
	if decoded.Bin != "970436" {
		t.Errorf("Expected BIN 970436, got %s", decoded.Bin)
	}
	if decoded.Account != "9704360012345678" {
		t.Errorf("Expected Account 9704360012345678, got %s", decoded.Account)
	}
	if decoded.Amount != 250000 {
		t.Errorf("Expected Amount 250000, got %d", decoded.Amount)
	}
	if decoded.ServiceType != ServiceCard {
		t.Errorf("Expected ServiceType %s, got %s", ServiceCard, decoded.ServiceType)
	}
}