module vietqr

import strings
import net.urllib

pub fn crc16(data string) u16 {
	mut crc := u16(0xFFFF)
	for b in data.bytes() {
		crc ^= (u16(b) << 8)
		for _ in 0 .. 8 {
			if (crc & 0x8000) != 0 {
				crc = ((crc << 1) ^ 0x1021) & 0xFFFF
			} else {
				crc = (crc << 1) & 0xFFFF
			}
		}
	}
	return crc
}

pub fn quicklink(bank_bin string, account string, template string, amount u64, memo string, base_url string, format string) string {
	ext := if format.to_lower() == 'svg' { '.svg' } else { '.png' }
	slug := '${bank_bin}-${account}-${template}${ext}'
	base := base_url.trim_right('/')

	mut params := []string{}
	if amount > 0 {
		params << 'amount=${amount}'
	}
	if memo != '' {
		params << 'addInfo=${urllib.query_escape(memo)}'
	}
	query := if params.len > 0 { '?' + params.join('&') } else { '' }
	return '${base}/${slug}${query}'
}
