package io.vietqr

import java.net.URLEncoder
import java.nio.charset.StandardCharsets

class QuickLink(val bank: String, val account: String) {
    var amount: Long = 0
    var memo: String = ""
    var accountName: String = ""
    var template: String = "compact2"
    var domain: String = "localhost:8080"
    var scheme: String = "https"

    fun amount(amt: Long) = apply { amount = amt }
    fun memo(note: String) = apply { memo = note }
    fun accountName(name: String) = apply { accountName = name }
    fun template(tmpl: String) = apply { template = tmpl }
    fun domain(dom: String) = apply { domain = dom }
    fun scheme(sch: String) = apply { scheme = sch }

    fun build(): String {
        val cleanAcc = EMVCo.sanitizeAccount(account)
        val cleanDomain = domain.trimEnd('/')
        val slug = "$bank-$cleanAcc-$template.png"

        val queryParams = mutableListOf<String>()
        if (amount > 0) queryParams.add("amount=$amount")
        if (memo.isNotEmpty()) {
            queryParams.add("addInfo=${urlEncode(EMVCo.sanitizeMemo(memo))}")
        }
        if (accountName.isNotEmpty()) {
            queryParams.add("accountName=${urlEncode(EMVCo.sanitizeName(accountName))}")
        }

        val query = if (queryParams.isNotEmpty()) "?${queryParams.joinToString("&")}" else ""
        return "$scheme://$cleanDomain/image/$slug$query"
    }

    private fun urlEncode(str: String): String {
        return URLEncoder.encode(str, StandardCharsets.UTF_8.toString())
    }
}
