# VietQR QuickLink URL Generator in AWK
# Usage: awk -f vietqr.awk -v bank="970422" -v account="0352350917" -v amount="50000" -v format="svg"

BEGIN {
    if (!template) template = "compact2"
    if (!base_url) base_url = "/image"
    if (!format) format = "png"
    ext = (tolower(format) == "svg") ? ".svg" : ".png"

    sub(/\/+$/, "", base_url)
    slug = bank "-" account "-" template ext

    params = ""
    if (amount > 0) params = "amount=" amount
    if (memo != "") {
        if (params != "") params = params "&addInfo=" memo
        else params = "addInfo=" memo
    }

    if (params != "") query = "?" params
    else query = ""

    print base_url "/" slug query
}
