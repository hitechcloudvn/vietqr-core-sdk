#lang racket

(provide crc16 format-tlv quicklink)

(define (crc16 str)
  (define bytes (string->bytes/utf-8 str))
  (for/fold ([crc #xFFFF])
            ([b (in-bytes bytes)])
    (define c1 (bitwise-and (bitwise-xor crc (arithmetic-shift b 8)) #xFFFF))
    (for/fold ([c c1])
              ([_ (in-range 8)])
      (if (not (zero? (bitwise-and c #x8000)))
          (bitwise-and (bitwise-xor (arithmetic-shift c 1) #x1021) #xFFFF)
          (bitwise-and (arithmetic-shift c 1) #xFFFF)))))

(define (format-tlv tag val)
  (format "~a~a~a" tag (~r (string-length val) #:min-width 2 #:pad-string "0") val))

(define (quicklink bank-bin account #:template [template "compact2"] #:amount [amount 0] #:memo [memo ""] #:base-url [base-url "/image"] #:format [fmt "png"])
  (define ext (if (string-ci=? fmt "svg") ".svg" ".png"))
  (define slug (format "~a-~a-~a~a" bank-bin account template ext))
  (define query
    (cond
      [(and (> amount 0) (non-empty-string? memo)) (format "?amount=~a&addInfo=~a" amount memo)]
      [(> amount 0) (format "?amount=~a" amount)]
      [(non-empty-string? memo) (format "?addInfo=~a" memo)]
      [else ""]))
  (format "~a/~a~a" (string-trim base-url "/" #:left? #f) slug query))
