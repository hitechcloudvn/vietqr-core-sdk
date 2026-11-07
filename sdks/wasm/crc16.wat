(module
  (memory (export "memory") 1)
  ;; Calculate CRC16-CCITT (poly 0x1021, init 0xFFFF)
  (func $crc16 (export "crc16") (param $ptr i32) (param $len i32) (result i32)
    (local $crc i32)
    (local $i i32)
    (local $j i32)
    (local $byte i32)
    (local.set $crc (i32.const 65535))
    (local.set $i (i32.const 0))
    (block $break_outer
      (loop $loop_outer
        (br_if $break_outer (i32.ge_u (local.get $i) (local.get $len)))
        (local.set $byte (i32.load8_u (i32.add (local.get $ptr) (local.get $i))))
        (local.set $crc (i32.xor (local.get $crc) (i32.shl (local.get $byte) (i32.const 8))))
        (local.set $j (i32.const 0))
        (block $break_inner
          (loop $loop_inner
            (br_if $break_inner (i32.ge_u (local.get $j) (i32.const 8)))
            (if (i32.and (local.get $crc) (i32.const 32768))
              (then
                (local.set $crc (i32.and (i32.xor (i32.shl (local.get $crc) (i32.const 1)) (i32.const 4129)) (i32.const 65535)))
              )
              (else
                (local.set $crc (i32.and (i32.shl (local.get $crc) (i32.const 1)) (i32.const 65535)))
              )
            )
            (local.set $j (i32.add (local.get $j) (i32.const 1)))
            (br $loop_inner)
          )
        )
        (local.set $i (i32.add (local.get $i) (i32.const 1)))
        (br $loop_outer)
      )
    )
    (local.get $crc)
  )
)
