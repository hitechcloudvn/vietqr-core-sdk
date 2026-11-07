module VietQR where

import Prelude
import Data.String (toLower)

quicklink :: String -> String -> String -> String -> String -> String
quicklink base bank account template format =
  let ext = if toLower format == "svg" then ".svg" else ".png"
  in base <> "/" <> bank <> "-" <> account <> "-" <> template <> ext
