package vietqr

import (
	"crypto/hmac"
	"crypto/sha512"
	"encoding/hex"
	"fmt"
	"net/url"
	"sort"
	"strings"
	"time"
)

// VNPayConfig holds credentials and endpoint configuration for VNPay v2.1.0.
type VNPayConfig struct {
	TmnCode    string
	HashSecret string
	PaymentURL string
	ReturnURL  string
	TestMode   bool
}

// NewVNPayConfig creates a new VNPayConfig.
func NewVNPayConfig(tmnCode, hashSecret string, testMode bool) *VNPayConfig {
	payURL := "https://pay.vnpayment.vn/paymentv2/vpcpay.html"
	if testMode {
		payURL = "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html"
	}
	return &VNPayConfig{
		TmnCode:    tmnCode,
		HashSecret: hashSecret,
		PaymentURL: payURL,
		TestMode:   testMode,
	}
}

// BuildPaymentURL constructs the authenticated VNPay checkout URL according to v2.1.0 specs.
func (cfg *VNPayConfig) BuildPaymentURL(
	amount uint64,
	orderInfo string,
	txnRef string,
	ipAddr string,
	returnURL string,
	bankCode string,
	orderType string,
	locale string,
) string {
	if returnURL == "" {
		returnURL = cfg.ReturnURL
	}
	if locale == "" {
		locale = "vn"
	}
	if orderType == "" {
		orderType = "other"
	}

	createDate := time.Now().Format("20060102150405")

	params := map[string]string{
		"vnp_Version":    "2.1.0",
		"vnp_Command":    "pay",
		"vnp_TmnCode":    cfg.TmnCode,
		"vnp_Locale":     locale,
		"vnp_CurrCode":   "VND",
		"vnp_TxnRef":     txnRef,
		"vnp_OrderInfo":  orderInfo,
		"vnp_OrderType":  orderType,
		"vnp_Amount":     fmt.Sprintf("%d", amount*100),
		"vnp_ReturnUrl":  returnURL,
		"vnp_IpAddr":     ipAddr,
		"vnp_CreateDate": createDate,
	}

	if bankCode != "" {
		params["vnp_BankCode"] = bankCode
	}

	keys := make([]string, 0, len(params))
	for k, v := range params {
		if v != "" {
			keys = append(keys, k)
		}
	}
	sort.Strings(keys)

	var hashParts []string
	var queryParts []string
	for _, k := range keys {
		val := params[k]
		encodedVal := url.QueryEscape(val)
		hashParts = append(hashParts, fmt.Sprintf("%s=%s", k, encodedVal))
		queryParts = append(queryParts, fmt.Sprintf("%s=%s", k, encodedVal))
	}

	signData := strings.Join(hashParts, "&")
	mac := hmac.New(sha512.New, []byte(cfg.HashSecret))
	mac.Write([]byte(signData))
	secureHash := hex.EncodeToString(mac.Sum(nil))

	queryParts = append(queryParts, fmt.Sprintf("vnp_SecureHash=%s", secureHash))
	return fmt.Sprintf("%s?%s", cfg.PaymentURL, strings.Join(queryParts, "&"))
}

// VerifyReturnURL verifies the authenticity of IPN/Return data from VNPay.
func (cfg *VNPayConfig) VerifyReturnURL(queryParams map[string]string) (bool, string) {
	vnpHash := queryParams["vnp_SecureHash"]
	if vnpHash == "" {
		return false, "Missing vnp_SecureHash"
	}

	keys := make([]string, 0, len(queryParams))
	for k, v := range queryParams {
		if k != "vnp_SecureHash" && k != "vnp_SecureHashType" && v != "" && strings.HasPrefix(k, "vnp_") {
			keys = append(keys, k)
		}
	}
	sort.Strings(keys)

	var hashParts []string
	for _, k := range keys {
		hashParts = append(hashParts, fmt.Sprintf("%s=%s", k, url.QueryEscape(queryParams[k])))
	}

	signData := strings.Join(hashParts, "&")
	mac := hmac.New(sha512.New, []byte(cfg.HashSecret))
	mac.Write([]byte(signData))
	calculatedHash := hex.EncodeToString(mac.Sum(nil))

	isValid := strings.EqualFold(calculatedHash, vnpHash)
	respCode := queryParams["vnp_ResponseCode"]
	return isValid, respCode
}
