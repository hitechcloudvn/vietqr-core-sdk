package vietqr

import (
	"fmt"
	"net/url"
	"strings"
)

// GenerateQuickLink creates a self-hosted link-based QR image URL (.png).
// If baseURL is empty, it returns a relative path "/image/..." for use on your own domain.
func GenerateQuickLink(baseURL, bankBinOrCode, account, template string, amount uint64, memo, accountName string) string {
	return GenerateQuickLinkWithFormat(baseURL, bankBinOrCode, account, template, "png", amount, memo, accountName)
}

// GenerateQuickLinkSvg creates a self-hosted link-based SVG vector QR image URL (.svg).
func GenerateQuickLinkSvg(baseURL, bankBinOrCode, account, template string, amount uint64, memo, accountName string) string {
	return GenerateQuickLinkWithFormat(baseURL, bankBinOrCode, account, template, "svg", amount, memo, accountName)
}

// GenerateQuickLinkWithFormat creates a self-hosted link-based QR image URL with specified format ("png" or "svg").
func GenerateQuickLinkWithFormat(baseURL, bankBinOrCode, account, template, format string, amount uint64, memo, accountName string) string {
	base := strings.TrimRight(baseURL, "/")
	if base == "" {
		base = "/image"
	}
	bin := NormalizeToBin(bankBinOrCode)
	tpl := template
	if tpl == "" {
		tpl = "compact2"
	}

	ext := ".png"
	if strings.ToLower(format) == "svg" {
		ext = ".svg"
	}

	res := fmt.Sprintf("%s/%s-%s-%s%s", base, bin, account, tpl, ext)
	var params []string

	if amount > 0 {
		params = append(params, fmt.Sprintf("amount=%d", amount))
	}
	if memo != "" {
		params = append(params, fmt.Sprintf("addInfo=%s", url.QueryEscape(memo)))
	}
	if accountName != "" {
		params = append(params, fmt.Sprintf("accountName=%s", url.QueryEscape(accountName)))
	}

	if len(params) > 0 {
		res += "?" + strings.Join(params, "&")
	}
	return res
}
