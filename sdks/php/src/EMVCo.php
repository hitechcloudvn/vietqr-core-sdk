<?php

namespace VietQR;

class EMVCo
{
    public const NAPAS_AID = 'A000000727';
    public const SERVICE_ACCOUNT = 'QRIBFTTA';
    public const SERVICE_CARD = 'QRIBFTTC';
    public const CURRENCY_VND = '704';
    public const COUNTRY_VN = 'VN';

    public static function crc16(string $data): string
    {
        $crc = 0xFFFF;
        $len = strlen($data);
        for ($i = 0; $i < $len; $i++) {
            $crc ^= (ord($data[$i]) << 8);
            for ($j = 0; $j < 8; $j++) {
                if ($crc & 0x8000) {
                    $crc = (($crc << 1) ^ 0x1021) & 0xFFFF;
                } else {
                    $crc = ($crc << 1) & 0xFFFF;
                }
            }
        }
        return strtoupper(str_pad(dechex($crc), 4, '0', STR_PAD_LEFT));
    }

    public static function stripAccents(string $str): string
    {
        $accents = [
            'a' => ['á','à','ả','ã','ạ','ă','ắ','ằ','ẳ','ẵ','ặ','â','ấ','ầ','ẩ','ẫ','ậ'],
            'A' => ['Á','À','Ả','Ã','Ạ','Ă','Ắ','Ằ','Ẳ','Ẵ','Ặ','Â','Ấ','Ầ','Ẩ','Ẫ','Ậ'],
            'd' => ['đ'], 'D' => ['Đ'],
            'e' => ['é','è','ẻ','ẽ','ẹ','ê','ế','ề','ể','ễ','ệ'],
            'E' => ['É','È','Ẻ','Ẽ','Ẹ','Ê','Ế','Ề','Ể','Ễ','Ệ'],
            'i' => ['í','ì','ỉ','ĩ','ị'], 'I' => ['Í','Ì','Ỉ','Ĩ','Ị'],
            'o' => ['ó','ò','ỏ','õ','ọ','ô','ố','ồ','ổ','ỗ','ộ','ơ','ớ','ờ','ở','ỡ','ợ'],
            'O' => ['Ó','Ò','Ỏ','Õ','Ọ','Ô','Ố','Ồ','Ổ','Ỗ','Ộ','Ơ','Ớ','Ờ','Ở','Ỡ','Ợ'],
            'u' => ['ú','ù','ủ','ũ','ụ','ư','ứ','ừ','ử','ữ','ự'],
            'U' => ['Ú','Ù','Ủ','Ũ','Ụ','Ư','Ứ','Ừ','Ử','Ữ','Ự'],
            'y' => ['ý','ỳ','ỷ','ỹ','ỵ'], 'Y' => ['Ý','Ỳ','Ỷ','Ỹ','Ỵ']
        ];
        foreach ($accents as $nonAccent => $accentChars) {
            $str = str_replace($accentChars, $nonAccent, $str);
        }
        return $str;
    }

    public static function sanitizeMemo(string $memo, int $maxLen = 50): string
    {
        $clean = self::stripAccents($memo);
        $clean = preg_replace('/[^a-zA-Z0-9 _-]/', ' ', $clean);
        $clean = preg_replace('/\s+/', ' ', trim($clean));
        return substr($clean, 0, min($maxLen, 50));
    }

    public static function sanitizeName(string $name): string
    {
        $clean = strtoupper(self::stripAccents($name));
        $clean = preg_replace('/[^A-Z0-9 ]/', ' ', $clean);
        $clean = preg_replace('/\s+/', ' ', trim($clean));
        return substr($clean, 0, 25);
    }

    public static function tlv(string $tag, string $val): string
    {
        return $tag . str_pad((string)strlen($val), 2, '0', STR_PAD_LEFT) . $val;
    }

    public static function build(
        string $bankBin,
        string $accountNo,
        int $amount = 0,
        ?string $memo = null,
        ?string $accountName = null,
        string $serviceType = self::SERVICE_ACCOUNT
    ): string {
        $cleanBin = preg_replace('/\D/', '', $bankBin);
        if (strlen($cleanBin) !== 6) {
            throw new \InvalidArgumentException("Invalid BIN '$bankBin', must be 6 digits.");
        }

        $cleanAcc = preg_replace('/[^a-zA-Z0-9]/', '', $accountNo);
        if (empty($cleanAcc)) {
            throw new \InvalidArgumentException("Account number cannot be empty.");
        }

        $subAcc = self::tlv('00', $cleanBin) . self::tlv('01', $cleanAcc);
        $tag38 = self::tlv('00', self::NAPAS_AID) . self::tlv('01', $subAcc) . self::tlv('02', $serviceType);

        $payload = '';
        $payload .= self::tlv('00', '01');
        $payload .= self::tlv('01', $amount > 0 ? '12' : '11');
        $payload .= self::tlv('38', $tag38);
        $payload .= self::tlv('53', self::CURRENCY_VND);

        if ($amount > 0) {
            $payload .= self::tlv('54', (string)$amount);
        }

        $payload .= self::tlv('58', self::COUNTRY_VN);

        if ($accountName !== null && trim($accountName) !== '') {
            $cleanName = self::sanitizeName($accountName);
            if (!empty($cleanName)) {
                $payload .= self::tlv('59', $cleanName);
            }
        }

        if ($memo !== null && trim($memo) !== '') {
            $cleanMemo = self::sanitizeMemo($memo);
            if (!empty($cleanMemo)) {
                $payload .= self::tlv('62', self::tlv('08', $cleanMemo));
            }
        }

        $payload .= '6304';
        $checksum = self::crc16($payload);
        return $payload . $checksum;
    }

    public static function verifyCRC(string $payload): bool
    {
        $payload = trim($payload);
        if (strlen($payload) < 8) return false;
        $data = substr($payload, 0, -4);
        $expected = self::crc16($data);
        return strtoupper(substr($payload, -4)) === $expected;
    }

    public const VNPAY_AID = 'A000000775';

    public static function buildVNPay(
        string $merchantId,
        string $merchantName,
        int $amount = 0,
        ?string $store = null,
        ?string $terminal = null,
        ?string $billNumber = null,
        ?string $mobileNumber = null,
        ?string $loyaltyNumber = null,
        ?string $reference = null,
        ?string $customerLabel = null,
        ?string $purpose = null
    ): string {
        $payload = '';
        $payload .= self::tlv('00', '01');
        $payload .= self::tlv('01', $amount > 0 ? '12' : '11');

        $provider = self::tlv('00', self::VNPAY_AID) . self::tlv('01', $merchantId);
        $payload .= self::tlv('26', $provider);

        $payload .= self::tlv('53', self::CURRENCY_VND);
        if ($amount > 0) {
            $payload .= self::tlv('54', (string)$amount);
        }
        $payload .= self::tlv('58', self::COUNTRY_VN);

        if (!empty($merchantName)) {
            $cleanName = self::sanitizeName($merchantName);
            if (!empty($cleanName)) {
                $payload .= self::tlv('59', $cleanName);
            }
        }

        $addData = '';
        if (!empty($billNumber)) $addData .= self::tlv('01', $billNumber);
        if (!empty($mobileNumber)) $addData .= self::tlv('02', $mobileNumber);
        if (!empty($store)) $addData .= self::tlv('03', self::stripAccents($store));
        if (!empty($loyaltyNumber)) $addData .= self::tlv('04', $loyaltyNumber);
        if (!empty($reference)) $addData .= self::tlv('05', $reference);
        if (!empty($customerLabel)) $addData .= self::tlv('06', $customerLabel);
        if (!empty($terminal)) $addData .= self::tlv('07', $terminal);
        if (!empty($purpose)) $addData .= self::tlv('08', self::sanitizeMemo($purpose));

        if (!empty($addData)) {
            $payload .= self::tlv('62', $addData);
        }

        $payload .= '6304';
        $checksum = self::crc16($payload);
        return $payload . $checksum;
    }

    public static function parseTLV(string $raw): array
    {
        $items = [];
        $idx = 0;
        $totalLen = strlen($raw);
        while ($idx + 4 <= $totalLen) {
            $tag = substr($raw, $idx, 2);
            $len = intval(substr($raw, $idx + 2, 2));
            $start = $idx + 4;
            $end = $start + $len;
            if ($end > $totalLen) break;
            $val = substr($raw, $start, $len);
            $items[] = ['tag' => $tag, 'length' => $len, 'value' => $val];
            $idx = $end;
        }
        return $items;
    }

    public static function decode(string $payload): array
    {
        $trimmed = trim($payload);
        if (strlen($trimmed) < 8) {
            return ['isValid' => false];
        }
        $dataLen = strlen($trimmed) - 4;
        $dataPart = substr($trimmed, 0, $dataLen);
        $rawCrc = substr($trimmed, $dataLen);
        $expectedCrc = self::crc16($dataPart);
        $isValid = strtoupper($rawCrc) === $expectedCrc;

        $res = [
            'isValid' => $isValid,
            'rawCrc' => $rawCrc,
            'expectedCrc' => $expectedCrc,
        ];

        $rootTlvs = self::parseTLV($dataPart);
        foreach ($rootTlvs as $item) {
            switch ($item['tag']) {
                case '00':
                    $res['version'] = $item['value'];
                    break;
                case '01':
                    $res['initMethod'] = $item['value'];
                    break;
                case '26':
                case '38':
                    $subTlvs = self::parseTLV($item['value']);
                    foreach ($subTlvs as $sub) {
                        switch ($sub['tag']) {
                            case '00':
                                $res['providerGuid'] = $sub['value'];
                                break;
                            case '01':
                                if (($res['providerGuid'] ?? '') === self::NAPAS_AID || $item['tag'] === '38') {
                                    $accTlvs = self::parseTLV($sub['value']);
                                    foreach ($accTlvs as $acc) {
                                        if ($acc['tag'] === '00') $res['bin'] = $acc['value'];
                                        if ($acc['tag'] === '01') $res['account'] = $acc['value'];
                                    }
                                } else {
                                    $res['providerMerchantId'] = $sub['value'];
                                }
                                break;
                            case '02':
                                $res['serviceType'] = $sub['value'];
                                break;
                        }
                    }
                    break;
                case '53':
                    $res['currency'] = $item['value'];
                    break;
                case '54':
                    $res['amount'] = floatval($item['value']);
                    break;
                case '58':
                    $res['country'] = $item['value'];
                    break;
                case '59':
                    $res['accountName'] = $item['value'];
                    $res['merchantName'] = $item['value'];
                    break;
                case '60':
                    $res['merchantCity'] = $item['value'];
                    break;
                case '62':
                    $addTlvs = self::parseTLV($item['value']);
                    foreach ($addTlvs as $add) {
                        switch ($add['tag']) {
                            case '01': $res['billNumber'] = $add['value']; break;
                            case '02': $res['mobileNumber'] = $add['value']; break;
                            case '03': $res['store'] = $add['value']; break;
                            case '05': $res['reference'] = $add['value']; break;
                            case '07': $res['terminal'] = $add['value']; break;
                            case '08': $res['memo'] = $add['value']; break;
                        }
                    }
                    break;
            }
        }
        return $res;
    }
}
