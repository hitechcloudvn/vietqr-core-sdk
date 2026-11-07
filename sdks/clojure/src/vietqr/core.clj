(ns vietqr.core
  (:import [java.net URLEncoder]
           [java.nio.charset StandardCharsets]
           [javax.crypto Mac]
           [javax.crypto.spec SecretKeySpec]))

(defn crc16 [^bytes data]
  (let [len (alength data)]
    (loop [i 0
           crc 0xFFFF]
      (if (< i len)
        (let [b (bit-and (aget data i) 0xFF)
              crc (bit-xor crc (bit-shift-left b 8))
              crc (loop [bit 0 c crc]
                    (if (< bit 8)
                      (recur (inc bit)
                             (if (not (zero? (bit-and c 0x8000)))
                               (bit-and (bit-xor (bit-shift-left c 1) 0x1021) 0xFFFF)
                               (bit-and (bit-shift-left c 1) 0xFFFF)))
                      c))]
          (recur (inc i) crc))
        (bit-and crc 0xFFFF)))))

(defn format-tlv [tag value]
  (let [bs (.getBytes (str value) StandardCharsets/UTF_8)
        len (count bs)]
    (format "%s%02d%s" tag len value)))

(defn quicklink
  [{:keys [bank-bin account template amount memo account-name base-url format]
    :or {template "compact2" amount 0 memo "" account-name "" base-url "/image" format "png"}}]
  (let [ext (if (= (clojure.string/lower-case format) "svg") ".svg" ".png")
        slug (str bank-bin "-" account "-" template ext)
        base (clojure.string/replace base-url #"/+$" "")
        params (cond-> []
                 (pos? amount) (conj (str "amount=" amount))
                 (seq memo) (conj (str "addInfo=" (URLEncoder/encode (str memo) "UTF-8")))
                 (seq account-name) (conj (str "accountName=" (URLEncoder/encode (str account-name) "UTF-8"))))]
    (str base "/" slug (when (seq params) (str "?" (clojure.string/join "&" params))))))
