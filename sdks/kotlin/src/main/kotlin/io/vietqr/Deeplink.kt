package io.vietqr

import java.net.URLEncoder
import java.nio.charset.StandardCharsets

data class BankApp(
    val appId: String,
    val appName: String,
    val bankCode: String,
    val bin: String,
    val iosScheme: String,
    val androidScheme: String,
    val androidPackage: String,
    val androidIntentHost: String = "",
    val appStoreId: String = "",
    val autofill: Boolean = false
)

class Deeplink(val bank: String, val account: String) {
    var amount: Long = 0
    var memo: String = ""
    var accountName: String = ""
    var domain: String = "localhost:8080"
    var scheme: String = "https"

    fun amount(amt: Long) = apply { amount = amt }
    fun memo(note: String) = apply { memo = note }
    fun accountName(name: String) = apply { accountName = name }
    fun domain(dom: String) = apply { domain = dom }
    fun scheme(sch: String) = apply { scheme = sch }

    fun buildWebHub(): String {
        val cleanAcc = EMVCo.sanitizeAccount(account)
        val params = mutableListOf(
            "bin=${urlEncode(bank)}",
            "acc=${urlEncode(cleanAcc)}"
        )
        if (amount > 0) params.add("amount=$amount")
        if (memo.isNotEmpty()) params.add("desc=${urlEncode(EMVCo.sanitizeMemo(memo))}")
        if (accountName.isNotEmpty()) params.add("name=${urlEncode(EMVCo.sanitizeName(accountName))}")

        val cleanDomain = domain.trimEnd('/')
        return "$scheme://$cleanDomain/qr/pay?${params.joinToString("&")}"
    }

    fun buildIosScheme(app: BankApp): String {
        val cleanAcc = EMVCo.sanitizeAccount(account)
        val query = "ba=${urlEncode("$cleanAcc@$bank")}&am=$amount&tn=${urlEncode(EMVCo.sanitizeMemo(memo))}"
        return "${app.iosScheme}?$query"
    }

    fun buildAndroidIntent(app: BankApp, fallbackUrl: String? = null): String {
        val fb = fallbackUrl ?: buildWebHub()
        val fbEncoded = urlEncode(fb)
        return "intent://${app.androidIntentHost}#Intent;scheme=${app.androidScheme};package=${app.androidPackage};S.browser_fallback_url=$fbEncoded;end"
    }

    private fun urlEncode(str: String): String {
        return URLEncoder.encode(str, StandardCharsets.UTF_8.toString())
    }
}
