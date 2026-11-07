let quicklink = (~bankBin, ~account, ~template="compact2", ~format="png", ~baseUrl="/image") => {
  let ext = String.toLowerCase(format) == "svg" ? ".svg" : ".png"
  baseUrl ++ "/" ++ bankBin ++ "-" ++ account ++ "-" ++ template ++ ext
}
