package vietqr

import (
	_ "embed"
	"encoding/json"
	"fmt"
	"net/url"
	"strings"
	"sync"
)

//go:embed deeplinks.json
var embeddedDeeplinksJSON []byte

type BankAppDeeplink struct {
	AppID              string `json:"appId"`
	AppName            string `json:"appName"`
	BankName           string `json:"bankName"`
	BankCode           string `json:"bankCode"`
	BIN                string `json:"bin"`
	IOSScheme          string `json:"iosScheme"`
	AndroidIntentHost  string `json:"androidIntentHost"`
	AndroidScheme      string `json:"androidScheme"`
	AndroidPackage     string `json:"androidPackage"`
	Autofill           bool   `json:"autofill"`
}

var (
	deeplinksOnce sync.Once
	deeplinkList  []BankAppDeeplink
	deeplinkByApp map[string]BankAppDeeplink
)

func initDeeplinks() {
	deeplinksOnce.Do(func() {
		deeplinkByApp = make(map[string]BankAppDeeplink)
		_ = json.Unmarshal(embeddedDeeplinksJSON, &deeplinkList)
		for _, d := range deeplinkList {
			deeplinkByApp[strings.ToLower(d.AppID)] = d
			deeplinkByApp[strings.ToLower(d.BankCode)] = d
			deeplinkByApp[d.BIN] = d
		}
	})
}

// GetAllDeeplinks returns list of bank application deeplink specifications.
func GetAllDeeplinks() []BankAppDeeplink {
	initDeeplinks()
	return deeplinkList
}

// FindDeeplinkApp looks up app deeplink by app identifier or bank code.
func FindDeeplinkApp(appID string) *BankAppDeeplink {
	initDeeplinks()
	clean := strings.ToLower(strings.TrimSpace(appID))
	if d, ok := deeplinkByApp[clean]; ok {
		return &d
	}
	return nil
}

// GenerateDeeplink creates an iOS scheme URL or Android intent URI to launch mobile banking apps.
func GenerateDeeplink(appID, bankBinOrCode, account string, amount uint64, memo string, forIOS bool) (string, error) {
	app := FindDeeplinkApp(appID)
	if app == nil {
		return "", fmt.Errorf("banking app '%s' not supported for deeplink", appID)
	}

	bin := NormalizeToBin(bankBinOrCode)
	if forIOS {
		if app.IOSScheme != "" {
			switch app.AppID {
			case "mb":
				return fmt.Sprintf("%stransfer?bank=%s&acc=%s&amount=%d", app.IOSScheme, bin, account, amount), nil
			case "bidv":
				return fmt.Sprintf("%spayment?bank=%s&acc=%s&amount=%d", app.IOSScheme, bin, account, amount), nil
			default:
				return app.IOSScheme, nil
			}
		}
	}

	fallback := fmt.Sprintf("/qr/pay?app=%s&ba=%s@%s&am=%d&tn=%s",
		app.AppID,
		url.QueryEscape(account),
		url.QueryEscape(bin),
		amount,
		url.QueryEscape(memo),
	)

	intent := fmt.Sprintf("intent://%s#Intent;scheme=%s;package=%s;S.browser_fallback_url=%s;end",
		app.AndroidIntentHost,
		app.AndroidScheme,
		app.AndroidPackage,
		url.QueryEscape(fallback),
	)
	return intent, nil
}
