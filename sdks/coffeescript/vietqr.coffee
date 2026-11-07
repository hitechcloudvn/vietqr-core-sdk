quicklink = (bankBin, account, template = "compact2", amount = 0, memo = "", format = "png", baseUrl = "/image") ->
  ext = if format.toLowerCase() is "svg" then ".svg" else ".png"
  base = baseUrl.replace(/\/+$/, "")
  slug = "#{bankBin}-#{account}-#{template}#{ext}"
  params = []
  params.push "amount=#{amount}" if amount > 0
  params.push "addInfo=#{encodeURIComponent(memo)}" if memo
  query = if params.length then "?" + params.join("&") else ""
  "#{base}/#{slug}#{query}"

module.exports = { quicklink }
