#' Calculate CRC16-CCITT
#' @param text Input string
#' @return 4-character uppercase hex string
vietqr_crc16 <- function(text) {
  bytes <- utf8ToInt(text)
  crc <- 0xFFFF
  for (b in bytes) {
    crc <- bitwXor(crc, bitwShiftL(b, 8))
    for (i in 1:8) {
      if (bitwAnd(crc, 0x8000) != 0) {
        crc <- bitwAnd(bitwXor(bitwShiftL(crc, 1), 0x1021), 0xFFFF)
      } else {
        crc <- bitwAnd(bitwShiftL(crc, 1), 0xFFFF)
      }
    }
  }
  sprintf("%04X", crc)
}

#' Generate QuickLink image URL (SVG or PNG)
#' @export
vietqr_quicklink <- function(bank_bin, account, template = "compact2", amount = 0, memo = "", account_name = "", base_url = "/image", format = "png") {
  ext <- if (tolower(format) == "svg") ".svg" else ".png"
  base <- sub("/+$", "", base_url)
  slug <- paste0(bank_bin, "-", account, "-", template, ext)
  params <- c()
  if (amount > 0) params <- c(params, paste0("amount=", amount))
  if (nzchar(memo)) params <- c(params, paste0("addInfo=", utils::URLencode(memo, reserved = TRUE)))
  if (nzchar(account_name)) params <- c(params, paste0("accountName=", utils::URLencode(account_name, reserved = TRUE)))
  query <- if (length(params) > 0) paste0("?", paste(params, collapse = "&")) else ""
  paste0(base, "/", slug, query)
}
