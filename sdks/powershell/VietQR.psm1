function Get-VietQrCrc16 {
    [CmdletBinding()]
    param([Parameter(Mandatory=$true)][string]$Text)

    $bytes = [System.Text.Encoding]::UTF8.GetBytes($Text)
    [uint16]$crc = 0xFFFF

    foreach ($b in $bytes) {
        $crc = $crc -bxor ([uint16]$b -shl 8)
        for ($i = 0; $i -lt 8; $i++) {
            if (($crc -band 0x8000) -ne 0) {
                $crc = (($crc -shl 1) -bxor 0x1021) -band 0xFFFF
            } else {
                $crc = ($crc -shl 1) -band 0xFFFF
            }
        }
    }
    return "{0:X4}" -f $crc
}

function New-VietQrQuickLink {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory=$true)][string]$BankBin,
        [Parameter(Mandatory=$true)][string]$Account,
        [string]$Template = "compact2",
        [long]$Amount = 0,
        [string]$Memo = "",
        [string]$Format = "png",
        [string]$BaseUrl = "/image"
    )

    $ext = if ($Format -eq "svg") { ".svg" } else { ".png" }
    $base = $BaseUrl.TrimEnd('/')
    $slug = "$BankBin-$Account-$Template$ext"

    $params = [System.Collections.Generic.List[string]]::new()
    if ($Amount -gt 0) { $params.Add("amount=$Amount") }
    if (![string]::IsNullOrEmpty($Memo)) { $params.Add("addInfo=" + [System.Uri]::EscapeDataString($Memo)) }

    $query = if ($params.Count -gt 0) { "?" + ($params -join "&") } else { "" }
    return "$base/$slug$query"
}

Export-ModuleMember -Function Get-VietQrCrc16, New-VietQrQuickLink
