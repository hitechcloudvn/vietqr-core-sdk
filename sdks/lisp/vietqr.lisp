(defpackage :vietqr
  (:use :cl)
  (:export :crc16 :format-tlv :quicklink))

(in-package :vietqr)

(defun crc16 (str)
  (let ((crc #xFFFF))
    (loop for ch across str
          for b = (char-code ch)
          do (setf crc (logand (logxor crc (ash b 8)) #xFFFF))
             (dotimes (i 8)
               (if (/= (logand crc #x8000) 0)
                   (setf crc (logand (logxor (ash crc 1) #x1021) #xFFFF))
                   (setf crc (logand (ash crc 1) #xFFFF)))))
    crc))

(defun format-tlv (tag val)
  (format nil "~A~2,'0D~A" tag (length val) val))

(defun quicklink (bank-bin account &key (template "compact2") (amount 0) (memo "") (base-url "/image") (format "png"))
  (let* ((ext (if (string-equal format "svg") ".svg" ".png"))
         (slug (format nil "~A-~A-~A~A" bank-bin account template ext))
         (base (string-right-trim "/" base-url))
         (query (cond
                  ((and (> amount 0) (> (length memo) 0)) (format nil "?amount=~D&addInfo=~A" amount memo))
                  ((> amount 0) (format nil "?amount=~D" amount))
                  ((> (length memo) 0) (format nil "?addInfo=~A" memo))
                  (t ""))))
    (format nil "~A/~A~A" base slug query)))
