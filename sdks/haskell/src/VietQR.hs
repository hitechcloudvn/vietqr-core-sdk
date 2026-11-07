{-# LANGUAGE OverloadedStrings #-}

module VietQR (
    crc16,
    formatTlv,
    quicklink
) where

import Data.Word (Word8, Word16)
import Data.Bits (shiftL, xor, (.&.))
import qualified Data.ByteString as BS
import Text.Printf (printf)

crc16 :: BS.ByteString -> Word16
crc16 = BS.foldl' updateByte 0xFFFF
  where
    updateByte :: Word16 -> Word8 -> Word16
    updateByte crc b = foldl (\acc _ -> stepBit acc) (crc `xor` (fromIntegral b `shiftL` 8)) [0..7]

    stepBit :: Word16 -> Word16
    stepBit c = if (c .&. 0x8000) /= 0
                then (c `shiftL` 1) `xor` 0x1021
                else c `shiftL` 1

formatTlv :: String -> String -> String
formatTlv tag val = printf "%s%02d%s" tag (length val) val

quicklink :: String -> String -> String -> Integer -> String -> String -> String -> String
quicklink baseUrl bank account template amount memo fmt =
    let ext = if fmt == "svg" then ".svg" else ".png"
        slug = printf "%s-%s-%s%s" bank account template ext
        base = reverse . dropWhile (== '/') . reverse $ baseUrl
        params = [printf "amount=%d" amount | amount > 0] ++
                 [printf "addInfo=%s" memo | not (null memo)]
        query = if null params then "" else "?" ++ unwords params
    in printf "%s/%s%s" base slug query
