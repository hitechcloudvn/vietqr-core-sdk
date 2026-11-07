package vietqr

import (
	"fmt"
	"regexp"
	"strings"
	"unicode"
)

const (
	NapasAID        = "A000000727"
	ServiceAccount  = "QRIBFTTA"
	ServiceCard     = "QRIBFTTC"
	DefaultCurrency = "704"
	DefaultCountry  = "VN"
)

type ServiceType int

const (
	ServiceTypeAccount ServiceType = 0
	ServiceTypeCard    ServiceType = 1
)

type VietQrRequest struct {
	BankBinOrCode string
	AccountNumber string
	Amount        uint64
	Memo          string
	AccountName   string
	ServiceType   ServiceType
}

// CRC16 calculates CRC-CCITT (False, polynomial 0x1021, initial value 0xFFFF).
func CRC16(data []byte) uint16 {
	crc := uint16(0xFFFF)
	for _, b := range data {
		crc ^= uint16(b) << 8
		for i := 0; i < 8; i++ {
			if (crc & 0x8000) != 0 {
				crc = (crc << 1) ^ 0x1021
			} else {
				crc <<= 1
			}
		}
	}
	return crc
}

func CRC16Hex(data []byte) string {
	return fmt.Sprintf("%04X", CRC16(data))
}

func tlv(tag string, val string) string {
	return fmt.Sprintf("%s%02d%s", tag, len(val), val)
}

// StripVietnameseAccents removes Vietnamese accents and diacritics.
func StripVietnameseAccents(s string) string {
	var b strings.Builder
	for _, r := range s {
		switch r {
		case 'a', 'á', 'à', 'ả', 'ã', 'ạ', 'ă', 'ắ', 'ằ', 'ẳ', 'ẵ', 'ặ', 'â', 'ấ', 'ầ', 'ẩ', 'ẫ', 'ậ':
			b.WriteRune('a')
		case 'A', 'Á', 'À', 'Ả', 'Ã', 'Ạ', 'Ă', 'Ắ', 'Ằ', 'Ẳ', 'Ẵ', 'Ặ', 'Â', 'Ấ', 'Ầ', 'Ẩ', 'Ẫ', 'Ậ':
			b.WriteRune('A')
		case 'd', 'đ':
			b.WriteRune('d')
		case 'D', 'Đ':
			b.WriteRune('D')
		case 'e', 'é', 'è', 'ẻ', 'ẽ', 'ẹ', 'ê', 'ế', 'ề', 'ể', 'ễ', 'ệ':
			b.WriteRune('e')
		case 'E', 'É', 'È', 'Ẻ', 'Ẽ', 'Ẹ', 'Ê', 'Ế', 'Ề', 'Ể', 'Ễ', 'Ệ':
			b.WriteRune('E')
		case 'i', 'í', 'ì', 'ỉ', 'ĩ', 'ị':
			b.WriteRune('i')
		case 'I', 'Í', 'Ì', 'Ỉ', 'Ĩ', 'Ị':
			b.WriteRune('I')
		case 'o', 'ó', 'ò', 'ỏ', 'õ', 'ọ', 'ô', 'ố', 'ồ', 'ổ', 'ỗ', 'ộ', 'ơ', 'ớ', 'ờ', 'ở', 'ỡ', 'ợ':
			b.WriteRune('o')
		case 'O', 'Ó', 'Ò', 'Ỏ', 'Õ', 'Ọ', 'Ô', 'Ố', 'Ồ', 'Ổ', 'Ỗ', 'Ộ', 'Ơ', 'Ớ', 'Ờ', 'Ở', 'Ỡ', 'Ợ':
			b.WriteRune('O')
		case 'u', 'ú', 'ù', 'ủ', 'ũ', 'ụ', 'ư', 'ứ', 'ừ', 'ử', 'ữ', 'ự':
			b.WriteRune('u')
		case 'U', 'Ú', 'Ù', 'Ủ', 'Ũ', 'Ụ', 'Ư', 'Ứ', 'Ừ', 'Ử', 'Ữ', 'Ự':
			b.WriteRune('U')
		case 'y', 'ý', 'ỳ', 'ỷ', 'ỹ', 'ỵ':
			b.WriteRune('y')
		case 'Y', 'Ý', 'Ỳ', 'Ỷ', 'Ỹ', 'Ỵ':
			b.WriteRune('Y')
		default:
			b.WriteRune(r)
		}
	}
	return b.String()
}

func SanitizeMemo(memo string, maxLen int) string {
	unaccented := StripVietnameseAccents(memo)
	reg := regexp.MustCompile(`[^a-zA-Z0-9 _-]`)
	cleaned := reg.ReplaceAllString(unaccented, " ")
	fields := strings.Fields(cleaned)
	joined := strings.Join(fields, " ")
	if maxLen <= 0 || maxLen > 50 {
		maxLen = 50
	}
	if len(joined) > maxLen {
		return strings.TrimSpace(joined[:maxLen])
	}
	return joined
}

func SanitizeName(name string) string {
	unaccented := strings.ToUpper(StripVietnameseAccents(name))
	var b strings.Builder
	for _, r := range unaccented {
		if unicode.IsLetter(r) || unicode.IsDigit(r) || r == ' ' {
			b.WriteRune(r)
		}
	}
	fields := strings.Fields(b.String())
	joined := strings.Join(fields, " ")
	if len(joined) > 25 {
		return strings.TrimSpace(joined[:25])
	}
	return joined
}

// Build generates an EMVCo VietQR payload according to NAPAS 247 specification.
func Build(req VietQrRequest) (string, error) {
	bin := NormalizeToBin(req.BankBinOrCode)
	if len(bin) != 6 {
		return "", fmt.Errorf("invalid Bank BIN: %s, expected 6 digits", req.BankBinOrCode)
	}

	var accBuilder strings.Builder
	for _, r := range req.AccountNumber {
		if unicode.IsLetter(r) || unicode.IsDigit(r) {
			accBuilder.WriteRune(r)
		}
	}
	cleanAcc := accBuilder.String()
	if len(cleanAcc) == 0 {
		return "", fmt.Errorf("account number cannot be empty")
	}

	// Tag 38
	subAcc := tlv("00", bin) + tlv("01", cleanAcc)
	svc := ServiceAccount
	if req.ServiceType == ServiceTypeCard {
		svc = ServiceCard
	}
	tag38Val := tlv("00", NapasAID) + tlv("01", subAcc) + tlv("02", svc)

	var root strings.Builder
	root.WriteString(tlv("00", "01")) // Version

	initMethod := "11"
	if req.Amount > 0 {
		initMethod = "12"
	}
	root.WriteString(tlv("01", initMethod))
	root.WriteString(tlv("38", tag38Val))
	root.WriteString(tlv("53", DefaultCurrency))

	if req.Amount > 0 {
		root.WriteString(tlv("54", fmt.Sprintf("%d", req.Amount)))
	}

	root.WriteString(tlv("58", DefaultCountry))

	if req.AccountName != "" {
		cleanName := SanitizeName(req.AccountName)
		if len(cleanName) > 0 {
			root.WriteString(tlv("59", cleanName))
		}
	}

	if req.Memo != "" {
		cleanMemo := SanitizeMemo(req.Memo, 50)
		if len(cleanMemo) > 0 {
			root.WriteString(tlv("62", tlv("08", cleanMemo)))
		}
	}

	root.WriteString("6304")
	crc := CRC16Hex([]byte(root.String()))
	root.WriteString(crc)

	return root.String(), nil
}

// VerifyCRC validates if an EMVCo VietQR string has a matching CRC16.
func VerifyCRC(payload string) bool {
	payload = strings.TrimSpace(payload)
	if len(payload) < 8 {
		return false
	}
	dataLen := len(payload) - 4
	expected := CRC16Hex([]byte(payload[:dataLen]))
	return strings.EqualFold(payload[dataLen:], expected)
}

const VNPayAID = "A000000775"

type VNPayQrRequest struct {
	MerchantID    string
	MerchantName  string
	Store         string
	Terminal      string
	Amount        uint64
	BillNumber    string
	MobileNumber  string
	LoyaltyNumber string
	Reference     string
	CustomerLabel string
	Purpose       string
}

// BuildVNPayPayload generates a valid VNPay-QR EMVCo string.
func BuildVNPayPayload(req *VNPayQrRequest) (string, error) {
	var root strings.Builder
	root.WriteString(tlv("00", "01"))

	initMethod := "11"
	if req.Amount > 0 {
		initMethod = "12"
	}
	root.WriteString(tlv("01", initMethod))

	provider := tlv("00", VNPayAID) + tlv("01", req.MerchantID)
	root.WriteString(tlv("26", provider))

	root.WriteString(tlv("53", DefaultCurrency))
	if req.Amount > 0 {
		root.WriteString(tlv("54", fmt.Sprintf("%d", req.Amount)))
	}
	root.WriteString(tlv("58", DefaultCountry))

	if req.MerchantName != "" {
		root.WriteString(tlv("59", SanitizeName(req.MerchantName)))
	}

	var addData strings.Builder
	if req.BillNumber != "" {
		addData.WriteString(tlv("01", req.BillNumber))
	}
	if req.MobileNumber != "" {
		addData.WriteString(tlv("02", req.MobileNumber))
	}
	if req.Store != "" {
		addData.WriteString(tlv("03", StripVietnameseAccents(req.Store)))
	}
	if req.LoyaltyNumber != "" {
		addData.WriteString(tlv("04", req.LoyaltyNumber))
	}
	if req.Reference != "" {
		addData.WriteString(tlv("05", req.Reference))
	}
	if req.CustomerLabel != "" {
		addData.WriteString(tlv("06", req.CustomerLabel))
	}
	if req.Terminal != "" {
		addData.WriteString(tlv("07", req.Terminal))
	}
	if req.Purpose != "" {
		addData.WriteString(tlv("08", SanitizeMemo(req.Purpose, 50)))
	}

	if addData.Len() > 0 {
		root.WriteString(tlv("62", addData.String()))
	}

	root.WriteString("6304")
	crc := CRC16Hex([]byte(root.String()))
	root.WriteString(crc)

	return root.String(), nil
}
type DecodedVietQr struct {
        IsValid            bool   `json:"isValid"`
        Version            string `json:"version,omitempty"`
        InitMethod         string `json:"initMethod,omitempty"`
        Bin                string `json:"bin,omitempty"`
        Account            string `json:"account,omitempty"`
        Amount             uint64 `json:"amount,omitempty"`
        Memo               string `json:"memo,omitempty"`
        AccountName        string `json:"accountName,omitempty"`
        ServiceType        string `json:"serviceType,omitempty"`
        Currency           string `json:"currency,omitempty"`
        Country            string `json:"country,omitempty"`
        MerchantName       string `json:"merchantName,omitempty"`
        MerchantCity       string `json:"merchantCity,omitempty"`
        Terminal           string `json:"terminal,omitempty"`
        Reference          string `json:"reference,omitempty"`
        BillNumber         string `json:"billNumber,omitempty"`
        MobileNumber       string `json:"mobileNumber,omitempty"`
        Store              string `json:"store,omitempty"`
        RawCRC             string `json:"rawCrc,omitempty"`
        ExpectedCRC        string `json:"expectedCrc,omitempty"`
        ProviderGUID       string `json:"providerGuid,omitempty"`
        ProviderMerchantID string `json:"providerMerchantId,omitempty"`
}

type TLVItem struct {
        Tag    string
        Length int
        Value  string
}

func ParseTLV(raw string) []TLVItem {
        var items []TLVItem
        idx := 0
        for idx+4 <= len(raw) {
                tag := raw[idx : idx+2]
                var length int
                _, err := fmt.Sscanf(raw[idx+2:idx+4], "%02d", &length)
                if err != nil || length < 0 {
                        break
                }
                start := idx + 4
                end := start + length
                if end > len(raw) {
                        break
                }
                items = append(items, TLVItem{Tag: tag, Length: length, Value: raw[start:end]})
                idx = end
        }
        return items
}

func DecodePayload(payload string) DecodedVietQr {
        trimmed := strings.TrimSpace(payload)
        if len(trimmed) < 8 {
                return DecodedVietQr{IsValid: false}
        }
        dataLen := len(trimmed) - 4
        dataPart := trimmed[:dataLen]
        rawCRC := trimmed[dataLen:]
        expectedCRC := CRC16Hex([]byte(dataPart))
        isValid := strings.EqualFold(rawCRC, expectedCRC)

        res := DecodedVietQr{
                IsValid:     isValid,
                RawCRC:      rawCRC,
                ExpectedCRC: expectedCRC,
        }

        rootTlvs := ParseTLV(dataPart)
        for _, item := range rootTlvs {
                switch item.Tag {
                case "00":
                        res.Version = item.Value
                case "01":
                        res.InitMethod = item.Value
                case "26", "38":
                        subTlvs := ParseTLV(item.Value)
                        for _, sub := range subTlvs {
                                switch sub.Tag {
                                case "00":
                                        res.ProviderGUID = sub.Value
                                case "01":
                                        if res.ProviderGUID == NapasAID || item.Tag == "38" {
                                                accTlvs := ParseTLV(sub.Value)
                                                for _, acc := range accTlvs {
                                                        if acc.Tag == "00" {
                                                                res.Bin = acc.Value
                                                        } else if acc.Tag == "01" {
                                                                res.Account = acc.Value
                                                        }
                                                }
                                        } else {
                                                res.ProviderMerchantID = sub.Value
                                        }
                                case "02":
                                        res.ServiceType = sub.Value
                                }
                        }
                case "53":
                        res.Currency = item.Value
                case "54":
                        var amt uint64
                        fmt.Sscanf(item.Value, "%d", &amt)
                        res.Amount = amt
                case "58":
                        res.Country = item.Value
                case "59":
                        res.AccountName = item.Value
                        res.MerchantName = item.Value
                case "60":
                        res.MerchantCity = item.Value
                case "62":
                        addTlvs := ParseTLV(item.Value)
                        for _, add := range addTlvs {
                                switch add.Tag {
                                case "01":
                                        res.BillNumber = add.Value
                                case "02":
                                        res.MobileNumber = add.Value
                                case "03":
                                        res.Store = add.Value
                                case "05":
                                        res.Reference = add.Value
                                case "07":
                                        res.Terminal = add.Value
                                case "08":
                                        res.Memo = add.Value
                                }
                        }
                }
        }
        return res
}