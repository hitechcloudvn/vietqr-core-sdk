package io.vietqr

import java.net.URLEncoder
import java.nio.charset.StandardCharsets
import java.text.SimpleDateFormat
import java.util.{Calendar, TimeZone}
import javax.crypto.Mac
import javax.crypto.spec.SecretKeySpec
import scala.collection.immutable.TreeMap

object VietQR {
  val NAPAS_AID = "A000000727"
  val SERVICE_ACCOUNT = "QRIBFTTA"
  val CURRENCY_VND = "704"
  val COUNTRY_VN = "VN"

  def crc16(data: Array[Byte]): Int = {
    var crc = 0xFFFF
    for (b <- data) {
      crc ^= (b & 0xFF) << 8
      for (_ <- 0 until 8) {
        if ((crc & 0x8000) != 0) {
          crc = ((crc << 1) ^ 0x1021) & 0xFFFF
        } else {
          crc = (crc << 1) & 0xFFFF
        }
      }
    }
    crc & 0xFFFF
  }

  def formatTlv(tag: String, value: String): String = {
    val len = value.getBytes(StandardCharsets.UTF_8).length
    f"$tag%s$len%02d$value%s"
  }

  def buildPayload(
    bankBin: String,
    account: String,
    amount: Long = 0,
    memo: String = "",
    accountName: String = ""
  ): String = {
    val sb = new StringBuilder
    sb.append(formatTlv("00", "01"))
    sb.append(formatTlv("01", if (amount > 0) "12" else "11"))

    val merchantData = new StringBuilder
    merchantData.append(formatTlv("00", NAPAS_AID))
    val sub38 = formatTlv("00", bankBin) + formatTlv("01", account)
    merchantData.append(formatTlv("01", sub38))
    merchantData.append(formatTlv("02", SERVICE_ACCOUNT))
    sb.append(formatTlv("38", merchantData.toString()))

    sb.append(formatTlv("53", CURRENCY_VND))
    if (amount > 0) sb.append(formatTlv("54", amount.toString))
    sb.append(formatTlv("58", COUNTRY_VN))
    if (accountName.nonEmpty) sb.append(formatTlv("59", accountName))

    if (memo.nonEmpty) {
      val addData = formatTlv("08", memo)
      sb.append(formatTlv("62", addData))
    }

    val preCrc = sb.toString() + "6304"
    val crc = crc16(preCrc.getBytes(StandardCharsets.UTF_8))
    f"$preCrc%sf$crc%04X"
  }

  def quicklink(
    bankBin: String,
    account: String,
    template: String = "compact2",
    amount: Long = 0,
    memo: String = "",
    accountName: String = "",
    baseUrl: String = "/image",
    format: String = "png"
  ): String = {
    val base = baseUrl.replaceAll("/+$", "")
    val ext = if (format.equalsIgnoreCase("svg")) ".svg" else ".png"
    val url = s"$base/$bankBin-$account-$template$ext"
    val params = collection.mutable.ListBuffer[String]()
    if (amount > 0) params += s"amount=$amount"
    if (memo.nonEmpty) params += s"addInfo=${URLEncoder.encode(memo, "UTF-8")}"
    if (accountName.nonEmpty) params += s"accountName=${URLEncoder.encode(accountName, "UTF-8")}"
    if (params.nonEmpty) s"$url?${params.mkString("&")}" else url
  }
}

class VNPayGateway(val tmnCode: String, val hashSecret: String, val testMode: Boolean = true) {
  val paymentUrl: String = if (testMode) "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html" else "https://pay.vnpayment.vn/paymentv2/vpcpay.html"

  def buildPaymentUrl(
    amount: Long,
    orderInfo: String,
    txnRef: String,
    ipAddr: String,
    returnUrl: String,
    bankCode: Option[String] = None,
    orderType: String = "other",
    locale: String = "vn"
  ): String = {
    val cld = Calendar.getInstance(TimeZone.getTimeZone("Etc/GMT+7"))
    val fmt = new SimpleDateFormat("yyyyMMddHHmmss")
    val createDate = fmt.format(cld.getTime)

    var map = TreeMap[String, String](
      "vnp_Version" -> "2.1.0",
      "vnp_Command" -> "pay",
      "vnp_TmnCode" -> tmnCode,
      "vnp_Amount" -> (amount * 100).toString,
      "vnp_CurrCode" -> "VND",
      "vnp_TxnRef" -> txnRef,
      "vnp_OrderInfo" -> orderInfo,
      "vnp_OrderType" -> orderType,
      "vnp_Locale" -> locale,
      "vnp_ReturnUrl" -> returnUrl,
      "vnp_IpAddr" -> ipAddr,
      "vnp_CreateDate" -> createDate
    )
    bankCode.filter(_.nonEmpty).foreach(bc => map += ("vnp_BankCode" -> bc))

    val hashData = map.map { case (k, v) => s"${URLEncoder.encode(k, "US-ASCII")}=${URLEncoder.encode(v, "US-ASCII")}" }.mkString("&")
    val mac = Mac.getInstance("HmacSHA512")
    mac.init(new SecretKeySpec(hashSecret.getBytes(StandardCharsets.UTF_8), "HmacSHA512"))
    val hash = mac.doFinal(hashData.getBytes(StandardCharsets.UTF_8)).map("%02x".format(_)).mkString

    s"$paymentUrl?$hashData&vnp_SecureHash=$hash"
  }
}
