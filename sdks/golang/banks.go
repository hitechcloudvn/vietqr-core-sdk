package vietqr

import (
	_ "embed"
	"encoding/json"
	"strings"
	"sync"
)

//go:embed banks.json
var embeddedBanksJSON []byte

type BankInfo struct {
	ID                uint32 `json:"id,omitempty"`
	Name              string `json:"name"`
	Code              string `json:"code"`
	BIN               string `json:"bin"`
	ShortName         string `json:"shortName"`
	Logo              string `json:"logo,omitempty"`
	TransferSupported int    `json:"transferSupported,omitempty"`
	LookupSupported   *int   `json:"lookupSupported,omitempty"`
	SwiftCode         string `json:"swiftCode,omitempty"`
}

var (
	banksOnce sync.Once
	banksList []BankInfo
	bankByBin  map[string]BankInfo
	bankByCode map[string]BankInfo
)

func initBanks() {
	banksOnce.Do(func() {
		bankByBin = make(map[string]BankInfo)
		bankByCode = make(map[string]BankInfo)
		_ = json.Unmarshal(embeddedBanksJSON, &banksList)
		for _, b := range banksList {
			bankByBin[strings.ToLower(b.BIN)] = b
			bankByCode[strings.ToLower(b.Code)] = b
			bankByCode[strings.ToLower(b.ShortName)] = b
		}
	})
}

// GetAllBanks returns all supported banks in Vietnam.
func GetAllBanks() []BankInfo {
	initBanks()
	return banksList
}

// FindBank finds bank info by code or BIN.
func FindBank(codeOrBin string) *BankInfo {
	initBanks()
	clean := strings.ToLower(strings.TrimSpace(codeOrBin))
	if b, ok := bankByBin[clean]; ok {
		return &b
	}
	if b, ok := bankByCode[clean]; ok {
		return &b
	}
	return nil
}

// NormalizeToBin resolves bank code or BIN to a 6-digit BIN.
func NormalizeToBin(codeOrBin string) string {
	b := FindBank(codeOrBin)
	if b != nil {
		return b.BIN
	}
	return strings.TrimSpace(codeOrBin)
}
