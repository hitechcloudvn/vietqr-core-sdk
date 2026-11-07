module VietQR

export crc16, format_tlv, quicklink

function crc16(data::Vector{UInt8})::UInt16
    crc::UInt16 = 0xFFFF
    for b in data
        crc = crc ⊻ (UInt16(b) << 8)
        for _ in 1:8
            if (crc & 0x8000) != 0
                crc = ((crc << 1) ⊻ 0x1021) & 0xFFFF
            else
                crc = (crc << 1) & 0xFFFF
            end
        end
    end
    return crc
end

crc16(str::String) = crc16(Vector{UInt8}(str))

function format_tlv(tag::String, val::String)::String
    len = sizeof(val)
    return "$tag$(lpad(len, 2, "0"))$val"
end

function quicklink(bank_bin::String, account::String; template::String="compact2", amount::Int=0, memo::String="", account_name::String="", base_url::String="/image", format::String="png")::String
    ext = lowercase(format) == "svg" ? ".svg" : ".png"
    base = rstrip(base_url, '/')
    slug = "$bank_bin-$account-$template$ext"
    params = String[]
    amount > 0 && push!(params, "amount=$amount")
    !isempty(memo) && push!(params, "addInfo=$(memo)")
    !isempty(account_name) && push!(params, "accountName=$(account_name)")
    query = isempty(params) ? "" : "?" * join(params, "&")
    return "$base/$slug$query"
end

end
