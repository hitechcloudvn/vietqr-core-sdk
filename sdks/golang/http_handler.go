package vietqr

import (
	"encoding/json"
	"net/http"
	"strconv"
)

// HandlerOptions configures the standard net/http handler.
type HandlerOptions struct {
	DefaultBank        string
	DefaultAccount     string
	DefaultAccountName string
	GatewayURL         string
}

// NewHTTPHandler creates an http.Handler serving standard VietQR endpoints:
// - /banks: List supported banks
// - /generate: Generate EMVCo QR code string
// - /quicklink: Generate visual QR image URL
// - /deeplinks: Generate mobile banking app deeplinks
func NewHTTPHandler(opts HandlerOptions) http.Handler {
	mux := http.NewServeMux()

	mux.HandleFunc("/banks", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		_ = json.NewEncoder(w).Encode(GetAllBanks())
	})

	mux.HandleFunc("/generate", func(w http.ResponseWriter, r *http.Request) {
		bank := r.URL.Query().Get("bank")
		if bank == "" {
			bank = opts.DefaultBank
		}
		account := r.URL.Query().Get("account")
		if account == "" {
			account = opts.DefaultAccount
		}

		if bank == "" || account == "" {
			http.Error(w, `{"error":"Missing bank or account"}`, http.StatusBadRequest)
			return
		}

		amount, _ := strconv.ParseUint(r.URL.Query().Get("amount"), 10, 64)
		memo := r.URL.Query().Get("memo")
		name := r.URL.Query().Get("accountName")
		if name == "" {
			name = opts.DefaultAccountName
		}

		qr, err := Build(VietQrRequest{
			BankBinOrCode: bank,
			AccountNumber: account,
			Amount:        amount,
			Memo:          memo,
			AccountName:   name,
			ServiceType:   ServiceTypeAccount,
		})

		if err != nil {
			http.Error(w, `{"error":"`+err.Error()+`"}`, http.StatusInternalServerError)
			return
		}

		w.Header().Set("Content-Type", "application/json")
		_ = json.NewEncoder(w).Encode(map[string]interface{}{
			"qrCode":  qr,
			"success": true,
		})
	})

	mux.HandleFunc("/quicklink", func(w http.ResponseWriter, r *http.Request) {
		bank := r.URL.Query().Get("bank")
		if bank == "" {
			bank = opts.DefaultBank
		}
		account := r.URL.Query().Get("account")
		if account == "" {
			account = opts.DefaultAccount
		}

		if bank == "" || account == "" {
			http.Error(w, `{"error":"Missing bank or account"}`, http.StatusBadRequest)
			return
		}

		amount, _ := strconv.ParseUint(r.URL.Query().Get("amount"), 10, 64)
		memo := r.URL.Query().Get("memo")
		template := r.URL.Query().Get("template")
		if template == "" {
			template = "compact2"
		}
		name := r.URL.Query().Get("accountName")
		if name == "" {
			name = opts.DefaultAccountName
		}
		domain := r.URL.Query().Get("domain")
		if domain == "" {
			domain = opts.GatewayURL
			if domain == "" {
				domain = "https://vietqr.net"
			}
		}

		link := GenerateQuickLink(domain, bank, account, template, amount, memo, name)

		w.Header().Set("Content-Type", "application/json")
		_ = json.NewEncoder(w).Encode(map[string]interface{}{
			"url":     link,
			"success": true,
		})
	})

	return mux
}
