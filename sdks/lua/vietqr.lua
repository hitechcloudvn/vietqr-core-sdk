local VietQR = {}

function VietQR.crc16(str)
    local crc = 0xFFFF
    for i = 1, #str do
        local b = string.byte(str, i)
        crc = (crc ~ (b << 8)) & 0xFFFF
        for _ = 1, 8 do
            if (crc & 0x8000) ~= 0 then
                crc = ((crc << 1) ~ 0x1021) & 0xFFFF
            else
                crc = (crc << 1) & 0xFFFF
            end
        end
    end
    return string.format("%04X", crc & 0xFFFF)
end

function VietQR.format_tlv(tag, val)
    return string.format("%s%02d%s", tag, #val, val)
end

function VietQR.quicklink(bank_bin, account, template, amount, memo, account_name, base_url, format)
    template = template or "compact2"
    amount = amount or 0
    base_url = base_url or "/image"
    format = format or "png"
    local ext = (string.lower(format) == "svg") and ".svg" or ".png"
    local base = string.gsub(base_url, "/+$", "")
    local slug = string.format("%s-%s-%s%s", bank_bin, account, template, ext)

    local params = {}
    if amount > 0 then table.insert(params, "amount=" .. tostring(amount)) end
    if memo and memo ~= "" then table.insert(params, "addInfo=" .. memo) end
    if account_name and account_name ~= "" then table.insert(params, "accountName=" .. account_name) end

    local query = (#params > 0) and ("?" .. table.concat(params, "&")) or ""
    return base .. "/" .. slug .. query
end

return VietQR
