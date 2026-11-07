namespace eval vietqr {
    proc crc16 {str} {
        set crc 0xFFFF
        set len [string length $str]
        for {set i 0} {$i < $len} {incr i} {
            scan [string index $str $i] %c b
            set crc [expr {($crc ^ ($b << 8)) & 0xFFFF}]
            for {set j 0} {$j < 8} {incr j} {
                if {($crc & 0x8000) != 0} {
                    set crc [expr {(($crc << 1) ^ 0x1021) & 0xFFFF}]
                } else {
                    set crc [expr {($crc << 1) & 0xFFFF}]
                }
            }
        }
        return [format "%04X" $crc]
    }

    proc quicklink {bank_bin account {template "compact2"} {amount 0} {memo ""} {base_url "/image"} {format "png"}} {
        set ext [expr {[string tolower $format] eq "svg" ? ".svg" : ".png"}]
        set base [string trimright $base_url "/"]
        set slug "${bank_bin}-${account}-${template}${ext}"
        set params [list]
        if {$amount > 0} { lappend params "amount=$amount" }
        if {$memo ne ""} { lappend params "addInfo=$memo" }
        set query [expr {[llength $params] > 0 ? "?[join $params &]" : ""}]
        return "${base}/${slug}${query}"
    }
}
