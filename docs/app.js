/**
 * VietQR Studio & Polyglot SDK Core Engine (Client-Side & Hybrid Gateway)
 * Author: HiTechCloud Vietnam <contact@hitechcloud.vn>
 * Corporate: Pho Tue SoftWare Solutions JSC
 * Design System: https://developers.hitechcloud.vn/
 * Standards: NAPAS 247 & EMVCo Merchant-Presented Mode (orgin/qr-orgin)
 * License: MIT
 */

// Datasets (Pre-populated with full offline & file:// resilience)
let banks = [
  {"id": 17, "name": "Ngân hàng TMCP Công thương Việt Nam", "code": "ICB", "bin": "970415", "shortName": "VietinBank", "logo": "/assets/banks/ICB.png", "transferSupported": 1, "lookupSupported": 1, "isTransfer": 1, "swiftCode": "ICBVVNVX"},
  {"id": 43, "name": "Ngân hàng TMCP Ngoại Thương Việt Nam", "code": "VCB", "bin": "970436", "shortName": "Vietcombank", "logo": "/assets/banks/VCB.png", "transferSupported": 1, "lookupSupported": 1, "isTransfer": 1, "swiftCode": "BFTVVNVX"},
  {"id": 4, "name": "Ngân hàng TMCP Đầu tư và Phát triển Việt Nam", "code": "BIDV", "bin": "970418", "shortName": "BIDV", "logo": "/assets/banks/BIDV.png", "transferSupported": 1, "lookupSupported": 1, "isTransfer": 1, "swiftCode": "BIDVVNVX"},
  {"id": 42, "name": "Ngân hàng Nông nghiệp và Phát triển Nông thôn Việt Nam", "code": "VBA", "bin": "970405", "shortName": "Agribank", "logo": "/assets/banks/VBA.png", "transferSupported": 1, "lookupSupported": 1, "isTransfer": 1, "swiftCode": "VBAAVNVX"},
  {"id": 26, "name": "Ngân hàng TMCP Phương Đông", "code": "OCB", "bin": "970448", "shortName": "OCB", "logo": "/assets/banks/OCB.png", "transferSupported": 1, "lookupSupported": 1, "isTransfer": 1, "swiftCode": "ORCOVNVX"},
  {"id": 21, "name": "Ngân hàng TMCP Quân đội", "code": "MB", "bin": "970422", "shortName": "MBBank", "logo": "/assets/banks/MB.png", "transferSupported": 1, "lookupSupported": 1, "isTransfer": 1, "swiftCode": "MSCBVNVX"},
  {"id": 38, "name": "Ngân hàng TMCP Kỹ thương Việt Nam", "code": "TCB", "bin": "970407", "shortName": "Techcombank", "logo": "/assets/banks/TCB.png", "transferSupported": 1, "lookupSupported": 1, "isTransfer": 1, "swiftCode": "VTCBVNVX"},
  {"id": 2, "name": "Ngân hàng TMCP Á Châu", "code": "ACB", "bin": "970416", "shortName": "ACB", "logo": "/assets/banks/ACB.png", "transferSupported": 1, "lookupSupported": 1, "isTransfer": 1, "swiftCode": "ASCBVNVX"},
  {"id": 47, "name": "Ngân hàng TMCP Việt Nam Thịnh Vượng", "code": "VPB", "bin": "970432", "shortName": "VPBank", "logo": "/assets/banks/VPB.png", "transferSupported": 1, "lookupSupported": 1, "isTransfer": 1, "swiftCode": "VPBKVNVX"},
  {"id": 39, "name": "Ngân hàng TMCP Tiên Phong", "code": "TPB", "bin": "970423", "shortName": "TPBank", "logo": "/assets/banks/TPB.png", "transferSupported": 1, "lookupSupported": 1, "isTransfer": 1, "swiftCode": "TPBVVNVX"},
  {"id": 36, "name": "Ngân hàng TMCP Sài Gòn Thương Tín", "code": "STB", "bin": "970403", "shortName": "Sacombank", "logo": "/assets/banks/SACOMBANK.png", "transferSupported": 1, "lookupSupported": 1, "isTransfer": 1, "swiftCode": "SGTTVNVX"},
  {"id": 12, "name": "Ngân hàng TMCP Phát triển Thành phố Hồ Chí Minh", "code": "HDB", "bin": "970437", "shortName": "HDBank", "logo": "/assets/banks/HDB.png", "transferSupported": 1, "lookupSupported": 1, "isTransfer": 1, "swiftCode": "HDBCVNVX"},
  {"id": 44, "name": "Ngân hàng TMCP Bản Việt", "code": "VCCB", "bin": "970454", "shortName": "VietCapitalBank", "logo": "/assets/banks/VCCB.png", "transferSupported": 1, "lookupSupported": 1, "isTransfer": 1, "swiftCode": "VCBCVNVX"},
  {"id": 31, "name": "Ngân hàng TMCP Sài Gòn", "code": "SCB", "bin": "970429", "shortName": "SCB", "logo": "/assets/banks/SCB.png", "transferSupported": 1, "lookupSupported": 1, "isTransfer": 1, "swiftCode": "SACLVNVX"},
  {"id": 45, "name": "Ngân hàng TMCP Quốc tế Việt Nam", "code": "VIB", "bin": "970441", "shortName": "VIB", "logo": "/assets/banks/VIB.png", "transferSupported": 1, "lookupSupported": 1, "isTransfer": 1, "swiftCode": "VNIBVNVX"},
  {"id": 35, "name": "Ngân hàng TMCP Sài Gòn - Hà Nội", "code": "SHB", "bin": "970443", "shortName": "SHB", "logo": "/assets/banks/SHB.png", "transferSupported": 1, "lookupSupported": 1, "isTransfer": 1, "swiftCode": "SHBAVNVX"},
  {"id": 10, "name": "Ngân hàng TMCP Xuất Nhập khẩu Việt Nam", "code": "EIB", "bin": "970431", "shortName": "Eximbank", "logo": "/assets/banks/EIB.png", "transferSupported": 1, "lookupSupported": 1, "isTransfer": 1, "swiftCode": "EBVIVNVX"},
  {"id": 22, "name": "Ngân hàng TMCP Hàng Hải", "code": "MSB", "bin": "970426", "shortName": "MSB", "logo": "/assets/banks/MSB.png", "transferSupported": 1, "lookupSupported": 1, "isTransfer": 1, "swiftCode": "MCOBVNVX"},
  {"id": 53, "name": "TMCP Việt Nam Thịnh Vượng - Ngân hàng số CAKE by VPBank", "code": "CAKE", "bin": "546034", "shortName": "CAKE", "logo": "/assets/banks/CAKE.png", "transferSupported": 1, "lookupSupported": 1, "isTransfer": 1, "swiftCode": null},
  {"id": 54, "name": "TMCP Việt Nam Thịnh Vượng - Ngân hàng số Ubank by VPBank", "code": "Ubank", "bin": "546035", "shortName": "Ubank", "logo": "/assets/banks/Ubank.png", "transferSupported": 1, "lookupSupported": 1, "isTransfer": 1, "swiftCode": null},
  {"id": 58, "name": "Ngân hàng số Timo by Ban Viet Bank", "code": "TIMO", "bin": "963388", "shortName": "Timo", "logo": "/assets/banks/TIMO.png", "transferSupported": 1, "lookupSupported": 0, "isTransfer": 1, "swiftCode": null},
  {"id": 57, "name": "Tổng Công ty Dịch vụ số Viettel", "code": "VTLMONEY", "bin": "971005", "shortName": "ViettelMoney", "logo": "/assets/banks/VTLMONEY.png", "transferSupported": 0, "lookupSupported": 1, "isTransfer": 0, "swiftCode": null},
  {"id": 56, "name": "Trung tâm dịch vụ tài chính số VNPT (VNPT Fintech)", "code": "VNPTMONEY", "bin": "971011", "shortName": "VNPTMoney", "logo": "/assets/banks/VNPTMONEY.png", "transferSupported": 0, "lookupSupported": 1, "isTransfer": 0, "swiftCode": null},
  {"id": 34, "name": "Ngân hàng TMCP Sài Gòn Công Thương", "code": "SGICB", "bin": "970400", "shortName": "SaigonBank", "logo": "/assets/banks/SGICB.png", "transferSupported": 1, "lookupSupported": 1, "isTransfer": 1, "swiftCode": "SBITVNVX"},
  {"id": 3, "name": "Ngân hàng TMCP Bắc Á", "code": "BAB", "bin": "970409", "shortName": "BacABank", "logo": "/assets/banks/BAB.png", "transferSupported": 1, "lookupSupported": 1, "isTransfer": 1, "swiftCode": "NASCVNVX"},
  {"id": 64, "name": "Ngân hàng số PVcomBank Pay", "code": "PVDB", "bin": "971133", "shortName": "PVcomBank Pay", "logo": "/assets/banks/PVCBPay.png", "transferSupported": 1, "lookupSupported": 1, "isTransfer": 1, "swiftCode": "WBVNVNVX"},
  {"id": 65, "name": "Ví điện tử MoMo", "code": "MOMO", "bin": "971025", "shortName": "MoMo", "logo": "/assets/banks/momo.png", "transferSupported": 1, "lookupSupported": 1, "isTransfer": 1, "swiftCode": null},
  {"id": 30, "name": "Ngân hàng TMCP Đại Chúng Việt Nam", "code": "PVCB", "bin": "970412", "shortName": "PVcomBank", "logo": "/assets/banks/PVCB.png", "transferSupported": 1, "lookupSupported": 1, "isTransfer": 1, "swiftCode": "WBVNVNVX"},
  {"id": 27, "name": "Ngân hàng TNHH MTV Việt Nam Hiện Đại", "code": "MBV", "bin": "970414", "shortName": "MBV", "logo": "/assets/banks/MBV.png", "transferSupported": 1, "lookupSupported": 1, "isTransfer": 1, "swiftCode": "OCBKUS3M"},
  {"id": 24, "name": "Ngân hàng TMCP Quốc Dân", "code": "NCB", "bin": "970419", "shortName": "NCB", "logo": "/assets/banks/NCB.png", "transferSupported": 1, "lookupSupported": 1, "isTransfer": 1, "swiftCode": "NVBAVNVX"},
  {"id": 37, "name": "Ngân hàng TNHH MTV Shinhan Việt Nam", "code": "SHBVN", "bin": "970424", "shortName": "ShinhanBank", "logo": "/assets/banks/SHBVN.png", "transferSupported": 1, "lookupSupported": 1, "isTransfer": 1, "swiftCode": "SHBKVNVX"},
  {"id": 1, "name": "Ngân hàng TMCP An Bình", "code": "ABB", "bin": "970425", "shortName": "ABBANK", "logo": "/assets/banks/ABB.png", "transferSupported": 1, "lookupSupported": 1, "isTransfer": 1, "swiftCode": "ABBKVNVX"},
  {"id": 41, "name": "Ngân hàng TMCP Việt Á", "code": "VAB", "bin": "970427", "shortName": "VietABank", "logo": "/assets/banks/VAB.png", "transferSupported": 1, "lookupSupported": 1, "isTransfer": 1, "swiftCode": "VNACVNVX"},
  {"id": 23, "name": "Ngân hàng TMCP Nam Á", "code": "NAB", "bin": "970428", "shortName": "NamABank", "logo": "/assets/banks/NAB.png", "transferSupported": 1, "lookupSupported": 1, "isTransfer": 1, "swiftCode": "NAMAVNVX"},
  {"id": 29, "name": "Ngân hàng TMCP Thịnh vượng và Phát triển", "code": "PGB", "bin": "970430", "shortName": "PGBank", "logo": "/assets/banks/PGB.png", "transferSupported": 1, "lookupSupported": 1, "isTransfer": 1, "swiftCode": "PGBLVNVX"},
  {"id": 46, "name": "Ngân hàng TMCP Việt Nam Thương Tín", "code": "VIETBANK", "bin": "970433", "shortName": "VietBank", "logo": "/assets/banks/VIETBANK.png", "transferSupported": 1, "lookupSupported": 1, "isTransfer": 1, "swiftCode": "VNTTVNVX"},
  {"id": 5, "name": "Ngân hàng TMCP Bảo Việt", "code": "BVB", "bin": "970438", "shortName": "BaoVietBank", "logo": "/assets/banks/BVB.png", "transferSupported": 1, "lookupSupported": 1, "isTransfer": 1, "swiftCode": "BVBVVNVX"},
  {"id": 33, "name": "Ngân hàng TMCP Đông Nam Á", "code": "SEAB", "bin": "970440", "shortName": "SeABank", "logo": "/assets/banks/SEAB.png", "transferSupported": 1, "lookupSupported": 1, "isTransfer": 1, "swiftCode": "SEAVVNVX"},
  {"id": 52, "name": "Ngân hàng Hợp tác xã Việt Nam", "code": "COOPBANK", "bin": "970446", "shortName": "COOPBANK", "logo": "/assets/banks/COOPBANK.png", "transferSupported": 1, "lookupSupported": 1, "isTransfer": 1, "swiftCode": null},
  {"id": 20, "name": "Ngân hàng TMCP Lộc Phát Việt Nam", "code": "LPB", "bin": "970449", "shortName": "LPBank", "logo": "/assets/banks/LPBANK.png", "transferSupported": 1, "lookupSupported": 1, "isTransfer": 1, "swiftCode": "LVBKVNVX"},
  {"id": 19, "name": "Ngân hàng TMCP Kiên Long", "code": "KLB", "bin": "970452", "shortName": "KienLongBank", "logo": "/assets/banks/KLB.png", "transferSupported": 1, "lookupSupported": 1, "isTransfer": 1, "swiftCode": "KLBKVNVX"},
  {"id": 55, "name": "Ngân hàng Đại chúng TNHH Kasikornbank", "code": "KBank", "bin": "668888", "shortName": "KBank", "logo": "/assets/banks/KBank.png", "transferSupported": 1, "lookupSupported": 1, "isTransfer": 1, "swiftCode": "KASIVNVX"},
  {"id": 798, "name": "Ví điện tử ZaloPay", "code": "ZALOPAY", "bin": "971101", "shortName": "ZaloPay", "logo": "/assets/banks/ZALOPAY.png", "transferSupported": 1, "lookupSupported": 1, "isTransfer": 1, "swiftCode": null},
  {"id": 18, "name": "Ngân hàng TNHH Indovina", "code": "IVB", "bin": "970434", "shortName": "IndovinaBank", "logo": "/assets/banks/IVB.png", "transferSupported": 1, "lookupSupported": 1, "isTransfer": 1, "swiftCode": null},
  {"id": 7, "name": "Ngân hàng TNHH MTV CIMB Việt Nam", "code": "CIMB", "bin": "422589", "shortName": "CIMB", "logo": "/assets/banks/CIMB.png", "transferSupported": 1, "lookupSupported": 1, "isTransfer": 1, "swiftCode": "CIBBVNVN"},
  {"id": 6, "name": "Ngân hàng Thương mại Ngoại thương Công nghệ số", "code": "CBB", "bin": "970444", "shortName": "CBBank", "logo": "/assets/banks/VCBNeo.png", "transferSupported": 1, "lookupSupported": 1, "isTransfer": 1, "swiftCode": "GTBAVNVX"},
  {"id": 49, "name": "Ngân hàng TNHH MTV Woori Việt Nam", "code": "WVN", "bin": "970457", "shortName": "Woori", "logo": "/assets/banks/WVN.png", "transferSupported": 1, "lookupSupported": 1, "isTransfer": 1, "swiftCode": null},
  {"id": 14, "name": "Ngân hàng TNHH MTV HSBC (Việt Nam)", "code": "HSBC", "bin": "458761", "shortName": "HSBC", "logo": "/assets/banks/HSBC.png", "transferSupported": 0, "lookupSupported": 1, "isTransfer": 0, "swiftCode": "HSBCVNVX"},
  {"id": 32, "name": "Ngân hàng Standard Chartered Bank Việt Nam", "code": "SCVN", "bin": "970410", "shortName": "StandardChartered", "logo": "/assets/banks/SCVN.png", "transferSupported": 0, "lookupSupported": 1, "isTransfer": 0, "swiftCode": "SCBLVNVX"},
  {"id": 28, "name": "Ngân hàng TNHH MTV Public Việt Nam", "code": "PBVN", "bin": "970439", "shortName": "PublicBank", "logo": "/assets/banks/PBVN.png", "transferSupported": 0, "lookupSupported": 1, "isTransfer": 0, "swiftCode": "VIDPVNVX"},
  {"id": 9, "name": "Ngân hàng TNHH MTV số Vikki", "code": "VIKKI", "bin": "970406", "shortName": "Vikki", "logo": "/assets/banks/DOB.png", "transferSupported": 0, "lookupSupported": 1, "isTransfer": 0, "swiftCode": "EACBVNVX"},
  {"id": 11, "name": "Ngân hàng Thương mại TNHH MTV Dầu Khí Toàn Cầu", "code": "GPB", "bin": "970408", "shortName": "GPBank", "logo": "/assets/banks/GPB.png", "transferSupported": 0, "lookupSupported": 1, "isTransfer": 0, "swiftCode": "GBNKVNVX"},
  {"id": 48, "name": "Ngân hàng Liên doanh Việt - Nga", "code": "VRB", "bin": "970421", "shortName": "VRB", "logo": "/assets/banks/VRB.png", "transferSupported": 0, "lookupSupported": 1, "isTransfer": 0, "swiftCode": null},
  {"id": 63, "name": "Ngân hàng Chính sách Xã hội", "code": "VBSP", "bin": "999888", "shortName": "VBSP", "logo": "/assets/banks/VBSP.png", "transferSupported": 0, "lookupSupported": 0, "isTransfer": 0, "swiftCode": null}
];
let deeplinks = [
  {
    "appId": "mb",
    "appName": "MB Bank",
    "bankName": "Ngân hàng TMCP Quân đội",
    "bankCode": "MB",
    "bin": "970422",
    "iosScheme": "mbbank://",
    "androidIntentHost": "",
    "androidScheme": "mbbank",
    "androidPackage": "com.mbmobile",
    "appStoreId": "id1205807363",
    "autofill": true,
    "supportVietQR": true,
    "supportVNPayQR": false
  },
  {
    "appId": "vcb",
    "appName": "VCB Digibank",
    "bankName": "Ngân hàng TMCP Ngoại Thương Việt Nam",
    "bankCode": "VCB",
    "bin": "970436",
    "iosScheme": "vietcombankmobile://",
    "androidIntentHost": "",
    "androidScheme": "vietcombankmobile",
    "androidPackage": "com.VCB",
    "appStoreId": "id561433133",
    "autofill": false,
    "supportVietQR": true,
    "supportVNPayQR": true
  },
  {
    "appId": "tcb",
    "appName": "Techcombank Mobile",
    "bankName": "Ngân hàng TMCP Kỹ thương Việt Nam",
    "bankCode": "TCB",
    "bin": "970407",
    "iosScheme": "tcb://",
    "androidIntentHost": "applink",
    "androidScheme": "tcb",
    "androidPackage": "vn.com.techcombank.bb.app",
    "appStoreId": "id1548623362",
    "autofill": false,
    "supportVietQR": true,
    "supportVNPayQR": false
  },
  {
    "appId": "bidv",
    "appName": "BIDV SmartBanking",
    "bankName": "Ngân hàng TMCP Đầu tư và Phát triển Việt Nam",
    "bankCode": "BIDV",
    "bin": "970418",
    "iosScheme": "bidv.smartbanking.partner://",
    "androidIntentHost": "payment",
    "androidScheme": "bidv.smartbanking.partner",
    "androidPackage": "com.vnpay.bidv",
    "appStoreId": "id1061867449",
    "autofill": true,
    "supportVietQR": true,
    "supportVNPayQR": true
  },
  {
    "appId": "tpb",
    "appName": "TPBank Mobile",
    "bankName": "Ngân hàng TMCP Tiên Phong",
    "bankCode": "TPB",
    "bin": "970423",
    "iosScheme": "hydro://",
    "androidIntentHost": "onboarding",
    "androidScheme": "hydro",
    "androidPackage": "com.tpb.mb.gprsandroid",
    "appStoreId": "id450464147",
    "autofill": false,
    "supportVietQR": true,
    "supportVNPayQR": false
  },
  {
    "appId": "icb",
    "appName": "VietinBank iPay",
    "bankName": "Ngân hàng TMCP Công thương Việt Nam",
    "bankCode": "ICB",
    "bin": "970415",
    "iosScheme": "vietinbankipay://",
    "androidIntentHost": "",
    "androidScheme": "vietinbankipay",
    "androidPackage": "com.vietinbank.ipay",
    "appStoreId": "id689963454",
    "autofill": true,
    "supportVietQR": true,
    "supportVNPayQR": true
  },
  {
    "appId": "vpb",
    "appName": "VPBank NEO",
    "bankName": "Ngân hàng TMCP Việt Nam Thịnh Vượng",
    "bankCode": "VPB",
    "bin": "970432",
    "iosScheme": "vpbankneo://",
    "androidIntentHost": "",
    "androidScheme": "vpbankneo",
    "androidPackage": "com.vnpay.vpbankonline",
    "appStoreId": "id1209349510",
    "autofill": false,
    "supportVietQR": true,
    "supportVNPayQR": false
  },
  {
    "appId": "acb",
    "appName": "ACB ONE",
    "bankName": "Ngân hàng TMCP Á Châu",
    "bankCode": "ACB",
    "bin": "970416",
    "iosScheme": "acbapp://",
    "androidIntentHost": "",
    "androidScheme": "acbapp",
    "androidPackage": "mobile.acb.com.vn",
    "appStoreId": "id950141024",
    "autofill": false,
    "supportVietQR": true,
    "supportVNPayQR": false
  },
  {
    "appId": "acb-biz",
    "appName": "ACB ONE Biz",
    "bankName": "Ngân hàng TMCP Á Châu (Doanh nghiệp)",
    "bankCode": "ACB",
    "bin": "970416",
    "iosScheme": "abaapp://",
    "androidIntentHost": "",
    "androidScheme": "abaapp",
    "androidPackage": "com.acb.acbb.prod",
    "appStoreId": "id1527633285",
    "autofill": false,
    "supportVietQR": true,
    "supportVNPayQR": false
  },
  {
    "appId": "vba",
    "appName": "Agribank E-Mobile Banking",
    "bankName": "Ngân hàng Nông nghiệp và Phát triển Nông thôn Việt Nam",
    "bankCode": "VBA",
    "bin": "970405",
    "iosScheme": "agribankmobile://",
    "androidIntentHost": "",
    "androidScheme": "agribankmobile",
    "androidPackage": "com.vnpay.Agribank3g",
    "appStoreId": "id935944952",
    "autofill": false,
    "supportVietQR": true,
    "supportVNPayQR": true
  },
  {
    "appId": "hdb",
    "appName": "HDBank",
    "bankName": "Ngân hàng TMCP Phát triển TP.HCM",
    "bankCode": "HDB",
    "bin": "970437",
    "iosScheme": "hdbankmobile://",
    "androidIntentHost": "",
    "androidScheme": "hdbankmobile",
    "androidPackage": "com.vnpay.hdbank",
    "appStoreId": "id1461658565",
    "autofill": false,
    "supportVietQR": true,
    "supportVNPayQR": true
  },
  {
    "appId": "stb",
    "appName": "Sacombank mBanking",
    "bankName": "Ngân hàng TMCP Sài Gòn Thương Tín",
    "bankCode": "STB",
    "bin": "970403",
    "iosScheme": "sacombankmobile://",
    "androidIntentHost": "",
    "androidScheme": "sacombankmobile",
    "androidPackage": "src.com.sacombank",
    "appStoreId": "id885814869",
    "autofill": false,
    "supportVietQR": true,
    "supportVNPayQR": false
  },
  {
    "appId": "shb",
    "appName": "SHB Mobile",
    "bankName": "Ngân hàng TMCP Sài Gòn - Hà Nội",
    "bankCode": "SHB",
    "bin": "970443",
    "iosScheme": "shbmobile://",
    "androidIntentHost": "",
    "androidScheme": "shbmobile",
    "androidPackage": "vn.shb.mbanking",
    "appStoreId": "id538278798",
    "autofill": false,
    "supportVietQR": true,
    "supportVNPayQR": true
  },
  {
    "appId": "seab",
    "appName": "SeAMobile",
    "bankName": "Ngân hàng TMCP Đông Nam Á",
    "bankCode": "SEAB",
    "bin": "970440",
    "iosScheme": "seabankmobile://",
    "androidIntentHost": "",
    "androidScheme": "seabankmobile",
    "androidPackage": "vn.com.seabank.mb1",
    "appStoreId": "id846407152",
    "autofill": false,
    "supportVietQR": true,
    "supportVNPayQR": false
  },
  {
    "appId": "vib",
    "appName": "MyVIB 2.0",
    "bankName": "Ngân hàng TMCP Quốc tế Việt Nam",
    "bankCode": "VIB",
    "bin": "970441",
    "iosScheme": "myvib2://",
    "androidIntentHost": "",
    "androidScheme": "myvib2",
    "androidPackage": "com.vib.myvib2",
    "appStoreId": "id1626624790",
    "autofill": false,
    "supportVietQR": true,
    "supportVNPayQR": false
  },
  {
    "appId": "msb",
    "appName": "MSB mBank",
    "bankName": "Ngân hàng TMCP Hàng Hải Việt Nam",
    "bankCode": "MSB",
    "bin": "970426",
    "iosScheme": "msbmobile://",
    "androidIntentHost": "",
    "androidScheme": "msbmobile",
    "androidPackage": "vn.com.msb.smartBanking",
    "appStoreId": "id436134873",
    "autofill": false,
    "supportVietQR": true,
    "supportVNPayQR": false
  },
  {
    "appId": "ocb",
    "appName": "OCB OMNI",
    "bankName": "Ngân hàng TMCP Phương Đông",
    "bankCode": "OCB",
    "bin": "970448",
    "iosScheme": "omniapp://",
    "androidIntentHost": "",
    "androidScheme": "omniapp",
    "androidPackage": "com.ocb.omniextra",
    "appStoreId": "id1358682577",
    "autofill": false,
    "supportVietQR": true,
    "supportVNPayQR": false
  },
  {
    "appId": "liobank",
    "appName": "Liobank",
    "bankName": "Ngân hàng số Liobank by OCB",
    "bankCode": "LIO",
    "bin": "970448",
    "iosScheme": "lio://",
    "androidIntentHost": "",
    "androidScheme": "lio",
    "androidPackage": "com.ocb.liobank",
    "appStoreId": "id6444787281",
    "autofill": false,
    "supportVietQR": true,
    "supportVNPayQR": false
  },
  {
    "appId": "lpb",
    "appName": "LPBank",
    "bankName": "Ngân hàng TMCP Lộc Phát Việt Nam",
    "bankCode": "LPB",
    "bin": "970449",
    "iosScheme": "lv24h://",
    "androidIntentHost": "",
    "androidScheme": "lv24h",
    "androidPackage": "vn.com.lpb.lienviet24h",
    "appStoreId": "id1488794748",
    "autofill": false,
    "supportVietQR": true,
    "supportVNPayQR": false
  },
  {
    "appId": "cake",
    "appName": "CAKE by VPBank",
    "bankName": "Ngân hàng số Cake",
    "bankCode": "CAKE",
    "bin": "546034",
    "iosScheme": "cake.vn://",
    "androidIntentHost": "",
    "androidScheme": "cake.vn",
    "androidPackage": "xyz.be.cake",
    "appStoreId": "id1551907051",
    "autofill": false,
    "supportVietQR": true,
    "supportVNPayQR": false
  },
  {
    "appId": "timo",
    "appName": "Timo by BVBank",
    "bankName": "Ngân hàng số Timo",
    "bankCode": "TIMO",
    "bin": "963388",
    "iosScheme": "plus://",
    "androidIntentHost": "",
    "androidScheme": "plus",
    "androidPackage": "io.lifestyle.plus",
    "appStoreId": "id1521230347",
    "autofill": false,
    "supportVietQR": true,
    "supportVNPayQR": false
  },
  {
    "appId": "bvb-digimi",
    "appName": "BVBank Digimi",
    "bankName": "Ngân hàng TMCP Bản Việt",
    "bankCode": "VCCB",
    "bin": "970454",
    "iosScheme": "bvbankdigimi://",
    "androidIntentHost": "",
    "androidScheme": "bvbankdigimi",
    "androidPackage": "vn.banvietbank.mobilebanking",
    "appStoreId": "id1526444697",
    "autofill": false,
    "supportVietQR": true,
    "supportVNPayQR": false
  },
  {
    "appId": "shbvn",
    "appName": "Shinhan SOL Vietnam",
    "bankName": "Ngân hàng TNHH MTV Shinhan Việt Nam",
    "bankCode": "SHBVN",
    "bin": "970424",
    "iosScheme": "shinhanglbvnbank://",
    "androidIntentHost": "",
    "androidScheme": "shinhanglbvnbank",
    "androidPackage": "com.shinhan.global.vn.bank",
    "appStoreId": "id1071033810",
    "autofill": false,
    "supportVietQR": true,
    "supportVNPayQR": true
  },
  {
    "appId": "nab",
    "appName": "Nam A Bank Open Banking",
    "bankName": "Ngân hàng TMCP Nam Á",
    "bankCode": "NAB",
    "bin": "970428",
    "iosScheme": "deeplinkapp://",
    "androidIntentHost": "nab/softotp",
    "androidScheme": "deeplinkapp",
    "androidPackage": "ops.namabank.com.vn",
    "appStoreId": "id1456997296",
    "autofill": false,
    "supportVietQR": true,
    "supportVNPayQR": false
  },
  {
    "appId": "abb",
    "appName": "ABBank",
    "bankName": "Ngân hàng TMCP An Bình",
    "bankCode": "ABB",
    "bin": "970425",
    "iosScheme": "abbankmobile://",
    "androidIntentHost": "",
    "androidScheme": "abbankmobile",
    "androidPackage": "com.vnpay.abbank",
    "appStoreId": "id1137160023",
    "autofill": false,
    "supportVietQR": true,
    "supportVNPayQR": true
  },
  {
    "appId": "eib",
    "appName": "Eximbank EDigi",
    "bankName": "Ngân hàng TMCP Xuất Nhập khẩu Việt Nam",
    "bankCode": "EIB",
    "bin": "970431",
    "iosScheme": "eximbankmobile://",
    "androidIntentHost": "",
    "androidScheme": "eximbankmobile",
    "androidPackage": "com.vnpay.EximBankOmni",
    "appStoreId": "id1242260338",
    "autofill": false,
    "supportVietQR": true,
    "supportVNPayQR": true
  },
  {
    "appId": "coopbank",
    "appName": "Co-opBank Mobile Banking",
    "bankName": "Ngân hàng Hợp tác xã Việt Nam",
    "bankCode": "COOPBANK",
    "bin": "970446",
    "iosScheme": "coopbankmobile://",
    "androidIntentHost": "",
    "androidScheme": "coopbankmobile",
    "androidPackage": "com.vnpay.coopbank",
    "appStoreId": "id1578445811",
    "autofill": false,
    "supportVietQR": true,
    "supportVNPayQR": true
  },
  {
    "appId": "pvcb",
    "appName": "PVConnect",
    "bankName": "Ngân hàng TMCP Đại Chúng Việt Nam",
    "bankCode": "PVCB",
    "bin": "970412",
    "iosScheme": "pvcombankapp://",
    "androidIntentHost": "",
    "androidScheme": "pvcombankapp",
    "androidPackage": "com.pvcombank.retail",
    "appStoreId": "id957284067",
    "autofill": false,
    "supportVietQR": true,
    "supportVNPayQR": false
  },
  {
    "appId": "wvn",
    "appName": "Woori WON Vietnam",
    "bankName": "Ngân hàng TNHH MTV Woori Việt Nam",
    "bankCode": "WVN",
    "bin": "970457",
    "iosScheme": "wvbs://",
    "androidIntentHost": "",
    "androidScheme": "wvbs",
    "androidPackage": "vn.com.woori.smart",
    "appStoreId": "id1501785125",
    "autofill": false,
    "supportVietQR": true,
    "supportVNPayQR": false
  },
  {
    "appId": "klb",
    "appName": "KienlongBank Plus",
    "bankName": "Ngân hàng TMCP Kiên Long",
    "bankCode": "KLB",
    "bin": "970452",
    "iosScheme": "kienlongbankmobilebanking://",
    "androidIntentHost": "ksbank.co",
    "androidScheme": "ksbank",
    "androidPackage": "com.sunshine.ksbank",
    "appStoreId": "id1562823941",
    "autofill": false,
    "supportVietQR": true,
    "supportVNPayQR": true
  },
  {
    "appId": "bvb",
    "appName": "BAOVIET Smart",
    "bankName": "Ngân hàng TMCP Bảo Việt",
    "bankCode": "BVB",
    "bin": "970438",
    "iosScheme": "baovietmobile://",
    "androidIntentHost": "",
    "androidScheme": "baovietmobile",
    "androidPackage": "com.vnpay.bvbank",
    "appStoreId": "id1504422967",
    "autofill": false,
    "supportVietQR": true,
    "supportVNPayQR": true
  },
  {
    "appId": "vab",
    "appName": "VietABank EzMobile",
    "bankName": "Ngân hàng TMCP Việt Á",
    "bankCode": "VAB",
    "bin": "970427",
    "iosScheme": "vabmobilebanking://",
    "androidIntentHost": "",
    "androidScheme": "vabmobilebanking",
    "androidPackage": "phn.com.vn.mb",
    "appStoreId": "id910897337",
    "autofill": false,
    "supportVietQR": true,
    "supportVNPayQR": true
  },
  {
    "appId": "vietbank",
    "appName": "Vietbank Digital Plus",
    "bankName": "Ngân hàng TMCP Việt Nam Thương Tín",
    "bankCode": "VIETBANK",
    "bin": "970433",
    "iosScheme": "vietbankmobilebanking://",
    "androidIntentHost": "",
    "androidScheme": "vietbankmobilebanking",
    "androidPackage": "com.vnpay.vietbank",
    "appStoreId": "id1461658565",
    "autofill": false,
    "supportVietQR": true,
    "supportVNPayQR": true
  },
  {
    "appId": "ncb",
    "appName": "NCB iziMobile",
    "bankName": "Ngân hàng TMCP Quốc Dân",
    "bankCode": "NCB",
    "bin": "970419",
    "iosScheme": "ncbizimobile://",
    "androidIntentHost": "",
    "androidScheme": "ncbizimobile",
    "androidPackage": "com.ncb.bank",
    "appStoreId": "id1465217154",
    "autofill": false,
    "supportVietQR": true,
    "supportVNPayQR": false
  },
  {
    "appId": "oceanbank",
    "appName": "OceanBank Mobile Banking",
    "bankName": "Ngân hàng Thương mại TNHH MTV Đại Dương",
    "bankCode": "MBV",
    "bin": "970414",
    "iosScheme": "oceanbankmobilebanking://",
    "androidIntentHost": "",
    "androidScheme": "oceanbankmobilebanking",
    "androidPackage": "com.vnpay.ocean",
    "appStoreId": "id1469028843",
    "autofill": false,
    "supportVietQR": true,
    "supportVNPayQR": true
  },
  {
    "appId": "pbvn",
    "appName": "PB engage VN",
    "bankName": "Ngân hàng TNHH MTV Public Việt Nam",
    "bankCode": "PBVN",
    "bin": "970439",
    "iosScheme": "publicbankmobile://",
    "androidIntentHost": "",
    "androidScheme": "publicbankmobile",
    "androidPackage": "com.vnpay.publicbank",
    "appStoreId": "id1573736472",
    "autofill": false,
    "supportVietQR": true,
    "supportVNPayQR": false
  },
  {
    "appId": "sgicb",
    "appName": "SAIGONBANK Smart Banking",
    "bankName": "Ngân hàng TMCP Sài Gòn Công Thương",
    "bankCode": "SGICB",
    "bin": "970400",
    "iosScheme": "saigonbankmobilebanking://",
    "androidIntentHost": "",
    "androidScheme": "Sgbmobile",
    "androidPackage": "com.vnpay.sgbank",
    "appStoreId": "id1481832587",
    "autofill": false,
    "supportVietQR": true,
    "supportVNPayQR": true
  },
  {
    "appId": "scb",
    "appName": "SCB Mobile Banking",
    "bankName": "Ngân hàng TMCP Sài Gòn",
    "bankCode": "SCB",
    "bin": "970429",
    "iosScheme": "scbmobilebanking://",
    "androidIntentHost": "",
    "androidScheme": "scbmobilebanking",
    "androidPackage": "com.vnpay.SCB",
    "appStoreId": "id954973621",
    "autofill": false,
    "supportVietQR": true,
    "supportVNPayQR": true
  },
  {
    "appId": "cimb",
    "appName": "OCTO by CIMB Vietnam",
    "bankName": "Ngân hàng TNHH MTV CIMB Việt Nam",
    "bankCode": "CIMB",
    "bin": "422589",
    "iosScheme": "cimb://",
    "androidIntentHost": "",
    "androidScheme": "cimb",
    "androidPackage": "vn.cimbbank.octo",
    "appStoreId": "id1318127958",
    "autofill": false,
    "supportVietQR": true,
    "supportVNPayQR": false
  },
  {
    "appId": "ivb",
    "appName": "IVB Mobile Banking",
    "bankName": "Ngân hàng TNHH Indovina",
    "bankCode": "IVB",
    "bin": "970434",
    "iosScheme": "ivbmobilebanking://",
    "androidIntentHost": "",
    "androidScheme": "ivbmobilebanking",
    "androidPackage": "com.vnpay.ivb",
    "appStoreId": "id1096963960",
    "autofill": false,
    "supportVietQR": true,
    "supportVNPayQR": true
  },
  {
    "appId": "vikki",
    "appName": "Vikki Digital Bank",
    "bankName": "Ngân hàng số Vikki by HDBank",
    "bankCode": "VIKKI",
    "bin": "970437",
    "iosScheme": "vikki://",
    "androidIntentHost": "",
    "androidScheme": "vikki",
    "androidPackage": "com.finx.vikki",
    "appStoreId": "id6471952024",
    "autofill": false,
    "supportVietQR": true,
    "supportVNPayQR": false
  },
  {
    "appId": "momo",
    "appName": "Ví MoMo",
    "bankName": "Ví điện tử MoMo",
    "bankCode": "MOMO",
    "bin": "971025",
    "iosScheme": "momo://",
    "androidIntentHost": "",
    "androidScheme": "momo",
    "androidPackage": "com.mservice.momotransfer",
    "appStoreId": "id918786111",
    "autofill": true,
    "supportVietQR": true,
    "supportVNPayQR": true
  },
  {
    "appId": "zalopay",
    "appName": "Ví ZaloPay",
    "bankName": "Ví điện tử ZaloPay",
    "bankCode": "ZALOPAY",
    "bin": "971101",
    "iosScheme": "zalopay://",
    "androidIntentHost": "",
    "androidScheme": "zalopay",
    "androidPackage": "vn.com.vng.zalopay",
    "appStoreId": "id1112407590",
    "autofill": true,
    "supportVietQR": true,
    "supportVNPayQR": true
  },
  {
    "appId": "shopeepay",
    "appName": "ShopeePay (AirPay)",
    "bankName": "Ví điện tử ShopeePay",
    "bankCode": "AIRPAY",
    "bin": "971036",
    "iosScheme": "airpay://",
    "androidIntentHost": "",
    "androidScheme": "airpay",
    "androidPackage": "com.airpay.vietnam",
    "appStoreId": "id1032301823",
    "autofill": false,
    "supportVietQR": true,
    "supportVNPayQR": true
  },
  {
    "appId": "vnpay",
    "appName": "Ví VNPAY",
    "bankName": "Ví điện tử VNPAY",
    "bankCode": "VNPAY",
    "bin": "971011",
    "iosScheme": "vnpay://",
    "androidIntentHost": "",
    "androidScheme": "vnpay",
    "androidPackage": "com.vnpay.wallet",
    "appStoreId": "id720864887",
    "autofill": true,
    "supportVietQR": true,
    "supportVNPayQR": true
  }
];

// App State
const state = {
  serviceType: 'QRIBFTTA', // QRIBFTTA (Account) | QRIBFTTC (Card)
  selectedBank: null,
  accountNumber: '0352350917',
  accountName: 'NGUYEN VAN A',
  amount: 50000,
  memo: 'UNG HO VIETQR',
  template: 'compact2', // compact2 | compact | qr_only | print | loax | vietqr_pro | payos
  ecLevel: 'M', // L | M | Q | H
  centerLogoType: 'vietqr', // vietqr | bank | custom | none
  customLogoDataUrl: null,
  rawPayload: '',
  activeTab: 'generator',
  currentLang: 'nodejs',
  quicklinkHost: 'current',
  sidebarCollapsed: false
};

// ---------------------------------------------------------------------------
// 1. UTILITIES & EMVCO ENCODING ENGINE
// ---------------------------------------------------------------------------

// CRC16-CCITT (False, poly 0x1021, init 0xFFFF)
function crc16(str) {
  let crc = 0xffff;
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    crc ^= c << 8;
    for (let j = 0; j < 8; j++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

function tlv(tag, val) {
  const len = String(val.length).padStart(2, '0');
  return `${tag}${len}${val}`;
}

function stripAccents(str) {
  if (!str) return '';
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D');
}

function sanitizeName(name) {
  if (!name) return '';
  return stripAccents(name)
    .toUpperCase()
    .replace(/[^A-Z0-9 ]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 25);
}

function sanitizeMemo(memo) {
  if (!memo) return '';
  return stripAccents(memo)
    .replace(/[^a-zA-Z0-9 -_]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 50);
}

// Number to Vietnamese words
function numberToVietnameseWords(num) {
  if (!num || num <= 0) return '';
  const digits = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];
  const units = ['', 'nghìn', 'triệu', 'tỷ', 'nghìn tỷ', 'triệu tỷ'];

  function readGroup(g) {
    const h = Math.floor(g / 100);
    const t = Math.floor((g % 100) / 10);
    const o = g % 10;
    let res = '';
    if (h > 0 || g >= 100) {
      res += digits[h] + ' trăm ';
    }
    if (t > 1) {
      res += digits[t] + ' mươi ';
      if (o === 1) res += 'mốt ';
      else if (o === 5) res += 'lăm ';
      else if (o > 0) res += digits[o] + ' ';
    } else if (t === 1) {
      res += 'mười ';
      if (o === 5) res += 'lăm ';
      else if (o > 0) res += digits[o] + ' ';
    } else if (o > 0) {
      if (h > 0) res += 'lẻ ';
      res += digits[o] + ' ';
    }
    return res.trim();
  }

  let strNum = Math.floor(num).toString();
  let groups = [];
  while (strNum.length > 0) {
    groups.push(parseInt(strNum.slice(-3), 10));
    strNum = strNum.slice(0, -3);
  }

  let words = [];
  for (let i = groups.length - 1; i >= 0; i--) {
    const g = groups[i];
    if (g > 0) {
      words.push(readGroup(g) + ' ' + units[i]);
    }
  }
  let result = words.join(' ').trim();
  if (result.length > 0) {
    result = result.charAt(0).toUpperCase() + result.slice(1) + ' đồng';
  }
  return result;
}

// Build standard VietQR EMVCo string
function buildVietQrPayload(bankBin, account, amount, memo, name, serviceType) {
  const cleanAcc = (account || '').replace(/[^a-zA-Z0-9]/g, '');
  const cleanBin = (bankBin || '').replace(/[^0-9]/g, '');
  const svc = serviceType === 'QRIBFTTC' ? 'QRIBFTTC' : 'QRIBFTTA';

  const subAcc = tlv('00', cleanBin) + tlv('01', cleanAcc);
  const tag38 = tlv('00', 'A000000727') + tlv('01', subAcc) + tlv('02', svc);

  let buf = '';
  buf += tlv('00', '01');
  buf += tlv('01', amount && amount > 0 ? '12' : '11');
  buf += tlv('38', tag38);
  buf += tlv('53', '704');

  if (amount && amount > 0) {
    buf += tlv('54', Math.floor(amount).toString());
  }

  buf += tlv('58', 'VN');

  const cleanName = sanitizeName(name);
  if (cleanName) {
    buf += tlv('59', cleanName);
  }

  const cleanMemo = sanitizeMemo(memo);
  if (cleanMemo) {
    buf += tlv('62', tlv('08', cleanMemo));
  }

  buf += '6304';
  const crc = crc16(buf);
  return buf + crc;
}

// Decode EMVCo TLV
function parseTLV(raw) {
  const items = [];
  let idx = 0;
  while (idx + 4 <= raw.length) {
    const tag = raw.substring(idx, idx + 2);
    const len = parseInt(raw.substring(idx + 2, idx + 4), 10);
    if (isNaN(len)) break;
    const start = idx + 4;
    const end = start + len;
    if (end > raw.length) break;
    const val = raw.substring(start, end);
    items.push({ tag, length: len, value: val });
    idx = end;
  }
  return items;
}

function decodeVietQrPayload(payload) {
  const trimmed = (payload || '').trim();
  if (trimmed.length < 8) return { isValid: false };

  const dataLen = trimmed.length - 4;
  const dataPart = trimmed.substring(0, dataLen);
  const rawCrc = trimmed.substring(dataLen);
  const expectedCrc = crc16(dataPart);
  const isValid = rawCrc.toUpperCase() === expectedCrc.toUpperCase();

  const decoded = {
    isValid,
    rawCrc,
    expectedCrc,
    version: null,
    initMethod: null,
    bin: null,
    account: null,
    serviceType: null,
    amount: null,
    memo: null,
    name: null,
    currency: null,
    country: null,
    terminal: null,
    billNumber: null,
    bankInfo: null
  };

  const root = parseTLV(dataPart);
  for (const item of root) {
    switch (item.tag) {
      case '00': decoded.version = item.value; break;
      case '01': decoded.initMethod = item.value === '12' ? 'Dynamic' : 'Static'; break;
      case '26':
      case '38': {
        const sub = parseTLV(item.value);
        for (const s of sub) {
          if (s.tag === '01') {
            const accTlvs = parseTLV(s.value);
            for (const a of accTlvs) {
              if (a.tag === '00') decoded.bin = a.value;
              if (a.tag === '01') decoded.account = a.value;
            }
          } else if (s.tag === '02') {
            decoded.serviceType = s.value;
          }
        }
        break;
      }
      case '53': decoded.currency = item.value === '704' ? 'VND (704)' : item.value; break;
      case '54': decoded.amount = parseInt(item.value, 10); break;
      case '58': decoded.country = item.value; break;
      case '59': decoded.name = item.value; break;
      case '62': {
        const add = parseTLV(item.value);
        for (const a of add) {
          if (a.tag === '01') decoded.billNumber = a.value;
          if (a.tag === '07') decoded.terminal = a.value;
          if (a.tag === '08') decoded.memo = a.value;
        }
        break;
      }
    }
  }

  if (decoded.bin && banks.length > 0) {
    decoded.bankInfo = banks.find(b => b.bin === decoded.bin);
  }

  return decoded;
}

// ---------------------------------------------------------------------------
// 2. BANK ASSETS & LOGOS
// ---------------------------------------------------------------------------
function getBankLogoUrl(bank) {
  if (!bank) return './assets/brand/vietqr.png';
  const code = (bank.code || '').toLowerCase();
  const bin = bank.bin || '';

  // Direct code match
  if (['mb', 'vcb', 'tcb', 'bidv', 'icb', 'vpb', 'tpb', 'acb', 'stb', 'hdb', 'vib', 'shb', 'eib', 'msb', 'cake', 'ubank', 'timo', 'momo', 'zalopay', 'pvcb', 'nab', 'ncb', 'abb', 'vab', 'klb', 'cbb', 'ivb', 'bvb', 'seab', 'pgb', 'vietbank', 'wvn', 'hsbc', 'scvn', 'kbank', 'sgicb', 'bab'].includes(code)) {
    return `./assets/banks/${code}.png`;
  }
  // Fallback by BIN if available
  if (bin) {
    return `./assets/banks/${bin}.png`;
  }
  return './assets/brand/vietqr.png';
}

// ---------------------------------------------------------------------------
// 3. OFFICIAL SVG TEMPLATE ENGINE (EXACT LAYOUT FROM ORGIN/QR-ORGIN)
// ---------------------------------------------------------------------------
function generateOfficialVectorSvg(template, payload, bank, account, amount, memo, name, ecLevel, centerLogoType, customLogoUrl) {
  const bankName = bank ? (bank.shortName || bank.code) : 'Ngân hàng';
  const bankFullName = bank ? bank.name : '';
  const bankLogoUrl = getBankLogoUrl(bank);
  const formattedAmount = amount && amount > 0 ? Number(amount).toLocaleString('vi-VN') + ' VND' : '';
  const formattedAcc = (account || '').replace(/(.{4})/g, '$1 ').trim();
  const safeName = sanitizeName(name) || 'NGUYEN VAN A';
  const safeMemo = sanitizeMemo(memo);

  // Generate pure high-resolution QR matrix via QRCode.js
  const tempDiv = document.createElement('div');
  const qrLevel = ecLevel === 'H' ? QRCode.CorrectLevel.H : (ecLevel === 'Q' ? QRCode.CorrectLevel.Q : (ecLevel === 'L' ? QRCode.CorrectLevel.L : QRCode.CorrectLevel.M));
  
  new QRCode(tempDiv, {
    text: payload,
    width: 360,
    height: 360,
    correctLevel: qrLevel
  });

  const canvas = tempDiv.querySelector('canvas');
  const qrDataUrl = canvas ? canvas.toDataURL('image/png') : '';

  // Center logo resolution
  let centerLogoSvg = '';
  if (centerLogoType === 'vietqr') {
    centerLogoSvg = `
      <rect x="235" y="235" width="70" height="70" rx="10" fill="#ffffff" stroke="#e2e8f0" stroke-width="1.5" />
      <image href="./assets/brand/vietqr.png" x="240" y="243" width="60" height="54" preserveAspectRatio="xMidYMid meet" />
    `;
  } else if (centerLogoType === 'bank') {
    centerLogoSvg = `
      <rect x="235" y="235" width="70" height="70" rx="10" fill="#ffffff" stroke="#e2e8f0" stroke-width="1.5" />
      <image href="${bankLogoUrl}" x="240" y="240" width="60" height="60" preserveAspectRatio="xMidYMid meet" />
    `;
  } else if (centerLogoType === 'custom' && customLogoUrl) {
    centerLogoSvg = `
      <rect x="235" y="235" width="70" height="70" rx="10" fill="#ffffff" stroke="#e2e8f0" stroke-width="1.5" />
      <image href="${customLogoUrl}" x="240" y="240" width="60" height="60" preserveAspectRatio="xMidYMid meet" />
    `;
  }

  // TEMPLATE 1: compact2 (540x640 - Official Standard Banner)
  if (template === 'compact2') {
    return `
      <svg xmlns="http://www.w3.org/2000/svg" width="540" height="640" viewBox="0 0 540 640" role="img">
        <title>VietQR ${bank ? bank.code : ''} ${account}</title>
        <!-- Card Background -->
        <rect width="540" height="640" rx="20" fill="#ffffff" stroke="#e2e8f0" stroke-width="1.5"/>

        <!-- Header Top Banner -->
        <path d="M 0 20 Q 0 0 20 0 L 520 0 Q 540 0 540 20 L 540 84 L 0 84 Z" fill="#f8fafc"/>
        <line x1="0" y1="84" x2="540" y2="84" stroke="#e2e8f0" stroke-width="1"/>

        <!-- Official Header Logos (Zero Color Alteration) -->
        <image href="./assets/brand/vietqr.png" x="28" y="22" width="110" height="42" preserveAspectRatio="xMidYMid meet" />
        <image href="./assets/brand/napas247.png" x="148" y="25" width="96" height="36" preserveAspectRatio="xMidYMid meet" />
        <image href="${bankLogoUrl}" x="400" y="20" width="112" height="46" preserveAspectRatio="xMidYMid meet" />

        <!-- Centered QR Matrix -->
        <g transform="translate(90, 106)">
          <rect width="360" height="360" rx="12" fill="#ffffff" stroke="#f1f5f9" stroke-width="1"/>
          <image href="${qrDataUrl}" x="0" y="0" width="360" height="360" />
        </g>
        ${centerLogoSvg}

        <!-- Bottom Transaction Info (Official Typography) -->
        <text x="270" y="515" text-anchor="middle" font-family="Arial, Inter, sans-serif" font-size="16" fill="#1e293b" font-weight="bold">${safeName}</text>
        <text x="270" y="542" text-anchor="middle" font-family="Arial, Inter, sans-serif" font-size="16" fill="#0284c7" font-weight="700">${formattedAcc}</text>
        ${formattedAmount ? `<text x="270" y="572" text-anchor="middle" font-family="Arial, Inter, sans-serif" font-size="16" fill="#059669" font-weight="bold">Số tiền: ${formattedAmount}</text>` : ''}
        ${safeMemo ? `<text x="270" y="${formattedAmount ? 602 : 574}" text-anchor="middle" font-family="Arial, Inter, sans-serif" font-size="13" fill="#64748b">Nội dung: ${safeMemo}</text>` : ''}
      </svg>
    `;
  }

  // TEMPLATE 2: compact (540x540 - Square Minimal Card)
  if (template === 'compact') {
    return `
      <svg xmlns="http://www.w3.org/2000/svg" width="540" height="540" viewBox="0 0 540 540" role="img">
        <title>VietQR ${bank ? bank.code : ''} ${account}</title>
        <rect width="540" height="540" rx="18" fill="#ffffff" stroke="#e2e8f0" stroke-width="1.5"/>
        
        <!-- Header -->
        <image href="./assets/brand/vietqr.png" x="25" y="20" width="100" height="38" preserveAspectRatio="xMidYMid meet" />
        <image href="./assets/brand/napas247.png" x="135" y="22" width="85" height="34" preserveAspectRatio="xMidYMid meet" />
        <image href="${bankLogoUrl}" x="410" y="18" width="105" height="42" preserveAspectRatio="xMidYMid meet" />
        <line x1="20" y1="70" x2="520" y2="70" stroke="#f1f5f9" stroke-width="1"/>

        <!-- QR Code -->
        <image href="${qrDataUrl}" x="95" y="85" width="350" height="350" />
        ${centerLogoSvg}

        <!-- Footer -->
        <text x="270" y="475" text-anchor="middle" font-family="Arial, Inter, sans-serif" font-size="16" fill="#1e293b" font-weight="bold">${safeName}</text>
        <text x="270" y="505" text-anchor="middle" font-family="Arial, Inter, sans-serif" font-size="15" fill="#0284c7" font-weight="700">${formattedAcc}</text>
      </svg>
    `;
  }

  // TEMPLATE 3: qr_only (490x490 - Pure QR Matrix)
  if (template === 'qr_only') {
    return `
      <svg xmlns="http://www.w3.org/2000/svg" width="490" height="490" viewBox="0 0 490 490" role="img">
        <rect width="490" height="490" rx="16" fill="#ffffff"/>
        <image href="${qrDataUrl}" x="20" y="20" width="450" height="450" />
        <g transform="translate(10, 10)">
          ${centerLogoSvg}
        </g>
      </svg>
    `;
  }

  // TEMPLATE 4: print (600x776 - Official Standee / Receipt Layout)
  if (template === 'print') {
    return `
      <svg xmlns="http://www.w3.org/2000/svg" width="600" height="776" viewBox="0 0 600 776" role="img">
        <rect width="600" height="776" fill="#ffffff" stroke="#000000" stroke-width="2"/>
        
        <text x="300" y="45" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" font-weight="900" fill="#144583">QUÉT MÃ ĐỂ THANH TOÁN</text>
        <text x="300" y="68" text-anchor="middle" font-family="Arial, sans-serif" font-size="12" fill="#555555">Hỗ trợ tất cả ứng dụng Ngân hàng &amp; Ví điện tử NAPAS 247</text>

        <!-- Header Logos -->
        <image href="./assets/brand/vietqr.png" x="40" y="85" width="105" height="38" preserveAspectRatio="xMidYMid meet" />
        <image href="./assets/brand/napas247.png" x="155" y="88" width="90" height="32" preserveAspectRatio="xMidYMid meet" />
        <image href="${bankLogoUrl}" x="450" y="82" width="110" height="42" preserveAspectRatio="xMidYMid meet" />
        <line x1="30" y1="135" x2="570" y2="135" stroke="#cccccc" stroke-width="1.5"/>

        <!-- QR Matrix -->
        <image href="${qrDataUrl}" x="120" y="155" width="360" height="360" />
        <g transform="translate(30, 20)">
          ${centerLogoSvg}
        </g>

        <!-- Details in Official Print Blues -->
        ${formattedAmount ? `<text x="300" y="560" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" fill="#214e89" font-weight="bold">Số tiền: ${formattedAmount}</text>` : ''}
        ${safeMemo ? `<text x="300" y="${formattedAmount ? 590 : 565}" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" fill="#214e89">Nội dung CK: ${safeMemo}</text>` : ''}
        <text x="300" y="${formattedAmount ? 620 : 595}" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" fill="#214e89">Tên chủ TK: ${safeName}</text>
        <text x="300" y="${formattedAmount ? 650 : 625}" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" fill="#144583" font-weight="bold">Số TK: ${account}</text>
        <text x="300" y="${formattedAmount ? 680 : 655}" text-anchor="middle" font-family="Arial, sans-serif" font-size="15" fill="#555555">${bankFullName || bankName}</text>
      </svg>
    `;
  }

  // TEMPLATE 5: loax (540x760 - Vertical Standee)
  if (template === 'loax') {
    return `
      <svg xmlns="http://www.w3.org/2000/svg" width="540" height="760" viewBox="0 0 540 760" role="img">
        <rect width="540" height="760" rx="24" fill="#ffffff" stroke="#e2e8f0" stroke-width="2"/>
        <path d="M 0 24 Q 0 0 24 0 L 516 0 Q 540 0 540 24 L 540 100 L 0 100 Z" fill="#0f172a"/>

        <image href="./assets/brand/vietqr.png" x="35" y="28" width="110" height="42" preserveAspectRatio="xMidYMid meet" />
        <image href="./assets/brand/napas247.png" x="155" y="30" width="95" height="36" preserveAspectRatio="xMidYMid meet" />
        <image href="${bankLogoUrl}" x="390" y="24" width="115" height="48" preserveAspectRatio="xMidYMid meet" />

        <image href="${qrDataUrl}" x="95" y="130" width="350" height="350" />
        <g transform="translate(5, 5)">
          ${centerLogoSvg}
        </g>

        <g transform="translate(60, 520)">
          <text x="210" y="30" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" fill="#0f172a" font-weight="bold">${safeName}</text>
          <text x="210" y="65" text-anchor="middle" font-family="monospace" font-size="20" fill="#0284c7" font-weight="700">${formattedAcc}</text>
          ${formattedAmount ? `<text x="210" y="100" text-anchor="middle" font-family="Arial, sans-serif" font-size="20" fill="#059669" font-weight="bold">${formattedAmount}</text>` : ''}
          ${safeMemo ? `<text x="210" y="${formattedAmount ? 130 : 100}" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" fill="#64748b">Lời nhắn: ${safeMemo}</text>` : ''}
        </g>
      </svg>
    `;
  }

  // TEMPLATE 6: vietqr_pro (540x540 - Enterprise Pro Card)
  if (template === 'vietqr_pro') {
    return `
      <svg xmlns="http://www.w3.org/2000/svg" width="540" height="540" viewBox="0 0 540 540" role="img">
        <rect width="540" height="540" rx="20" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
        <path d="M 0 20 Q 0 0 20 0 L 520 0 Q 540 0 540 20 L 540 76 L 0 76 Z" fill="#1e293b"/>

        <image href="./assets/brand/vietqr.png" x="30" y="18" width="105" height="40" preserveAspectRatio="xMidYMid meet" />
        <image href="./assets/brand/napas247.png" x="145" y="20" width="90" height="35" preserveAspectRatio="xMidYMid meet" />
        <image href="${bankLogoUrl}" x="405" y="16" width="105" height="44" preserveAspectRatio="xMidYMid meet" />

        <image href="${qrDataUrl}" x="95" y="90" width="350" height="350" />
        ${centerLogoSvg}

        <text x="270" y="480" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" fill="#0f172a" font-weight="bold">${safeName} &middot; ${formattedAcc}</text>
        ${formattedAmount ? `<text x="270" y="510" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" fill="#059669" font-weight="bold">${formattedAmount}</text>` : ''}
      </svg>
    `;
  }

  // TEMPLATE 7: payos (490x490 - Modern Clean)
  return `
    <svg xmlns="http://www.w3.org/2000/svg" width="490" height="490" viewBox="0 0 490 490" role="img">
      <rect width="490" height="490" rx="16" fill="#ffffff" stroke="#e2e8f0" stroke-width="1.5"/>
      <image href="${qrDataUrl}" x="25" y="25" width="440" height="440" />
      <g transform="translate(-15, -15)">
        ${centerLogoSvg}
      </g>
    </svg>
  `;
}

// ---------------------------------------------------------------------------
// 4. SELF-HOSTED QUICKLINKS & DEEPLINKS GENERATORS
// ---------------------------------------------------------------------------
function getQuicklinkBaseUrl() {
  if (state.quicklinkHost === 'prod') {
    return 'https://vietqr-core-sdk.hitechcloud.vn';
  }
  if (state.quicklinkHost === 'localhost') {
    return 'http://localhost:8080';
  }
  // Default: current window origin
  if (typeof window !== 'undefined' && window.location && window.location.origin && window.location.origin.startsWith('http')) {
    return window.location.origin;
  }
  return 'https://vietqr-core-sdk.hitechcloud.vn';
}

function buildCurrentQuicklinkUrl() {
  const base = getQuicklinkBaseUrl();
  const bin = state.selectedBank ? state.selectedBank.bin : '970422';
  const acc = (state.accountNumber || '').replace(/[^a-zA-Z0-9]/g, '');
  const tpl = state.template || 'compact2';
  const amt = state.amount || 0;
  const memo = state.memo || '';
  const name = state.accountName || '';

  let url = `${base}/image/${bin}-${acc}-${tpl}.png`;
  const params = [];
  if (amt > 0) params.push(`amount=${Math.floor(amt)}`);
  if (memo) params.push(`addInfo=${encodeURIComponent(memo)}`);
  if (name) params.push(`accountName=${encodeURIComponent(name)}`);

  if (params.length > 0) url += '?' + params.join('&');
  return url;
}

// Web Banking Portals Map (for Desktop users)
const webBankingUrls = {
  'vcb': 'https://vcbdigibank.vietcombank.com.vn/',
  'mb': 'https://online.mbbank.com.vn/',
  'tcb': 'https://ebank.tcb.com.vn/',
  'bidv': 'https://smartbanking.bidv.com.vn/',
  'icb': 'https://ipay.vietinbank.vn/',
  'ctg': 'https://ipay.vietinbank.vn/',
  'vpb': 'https://neo.vpbank.com.vn/',
  'acb': 'https://online.acb.com.vn/',
  'tpb': 'https://ebank.tpb.vn/',
  'stb': 'https://www.isacombank.com.vn/',
  'shb': 'https://ibanking.shb.com.vn/',
  'hdb': 'https://ebanking.hdbank.vn/',
  'vib': 'https://myvib.vib.com.vn/',
  'msb': 'https://ebank.msb.com.vn/',
  'ocb': 'https://omni.ocb.com.vn/',
  'seab': 'https://seanet.vn/',
  'vba': 'https://ibanking.agribank.com.vn/',
  'agribank': 'https://ibanking.agribank.com.vn/'
};

// Lookup Deeplink configuration by appId, bankCode, BIN or aliases
function findDeeplinkConfig(appIdOrBank) {
  if (!deeplinks || !deeplinks.length || !appIdOrBank) return null;
  
  const query = typeof appIdOrBank === 'string' 
    ? appIdOrBank.trim().toLowerCase() 
    : (appIdOrBank.code || appIdOrBank.appId || appIdOrBank.bin || '').trim().toLowerCase();

  const bin = typeof appIdOrBank === 'object' ? appIdOrBank.bin : query;

  // Direct match by appId, bankCode, or bin
  let match = deeplinks.find(d => 
    d.appId.toLowerCase() === query || 
    d.bankCode.toLowerCase() === query || 
    d.bin === bin
  );

  if (match) return match;

  // Match by shortName / bankName
  if (typeof appIdOrBank === 'object' && appIdOrBank.shortName) {
    const sName = appIdOrBank.shortName.toLowerCase();
    match = deeplinks.find(d => 
      d.appName.toLowerCase().includes(sName) || 
      (d.bankName && d.bankName.toLowerCase().includes(sName))
    );
    if (match) return match;
  }

  // Alias lookups
  const aliasMap = {
    'ctg': 'icb',
    'vietinbank': 'icb',
    'vietcombank': 'vcb',
    'techcombank': 'tcb',
    'mbbank': 'mb',
    'tpbank': 'tpb',
    'vpbank': 'vpb',
    'agribank': 'vba',
    'sacombank': 'stb',
    'seabank': 'seab',
    'lienvietpostbank': 'lio',
    'lpbank': 'lio'
  };

  const alias = aliasMap[query];
  if (alias) {
    return deeplinks.find(d => d.appId.toLowerCase() === alias || d.bankCode.toLowerCase() === alias);
  }

  return null;
}

// Generate precise mobile URI scheme or Android intent
function generateBankDeeplinkUrl(appId, bank, account, amount, memo, forIos = null) {
  const config = findDeeplinkConfig(appId) || findDeeplinkConfig(bank) || {
    appId: (typeof appId === 'string' ? appId : 'mb').toLowerCase(),
    appName: (bank && bank.shortName) || 'Ngân hàng',
    bin: (bank && bank.bin) || '970422',
    iosScheme: `${(typeof appId === 'string' ? appId : 'mb').toLowerCase()}://`,
    androidScheme: (typeof appId === 'string' ? appId : 'mb').toLowerCase(),
    androidPackage: 'com.mbmobile',
    androidIntentHost: ''
  };

  const bin = (bank && bank.bin) || config.bin || '970422';
  const amt = amount || 0;
  const mem = memo || '';
  const isIos = forIos !== null ? forIos : /iPhone|iPad|iPod/i.test(navigator.userAgent);

  if (isIos) {
    if (config.appId === 'mb') {
      return `mbbank://transfer?bank=${bin}&acc=${account}&amount=${amt}&memo=${encodeURIComponent(mem)}`;
    }
    if (config.appId === 'bidv') {
      return `bidv.smartbanking.partner://payment?bank=${bin}&acc=${account}&amount=${amt}`;
    }
    if (config.appId === 'momo') {
      return `momo://?action=p2p&phone=${account}&amount=${amt}&comment=${encodeURIComponent(mem)}`;
    }
    if (config.appId === 'zalopay') {
      return 'zalopay://launch';
    }
    return config.iosScheme || (config.androidScheme ? `${config.androidScheme}://` : `${config.appId}://`);
  }

  // Android Intent with Play Store fallback
  const playStore = `https://play.google.com/store/apps/details?id=${config.androidPackage || ''}`;
  return `intent://${config.androidIntentHost || ''}#Intent;scheme=${config.androidScheme || config.appId};package=${config.androidPackage || ''};S.browser_fallback_url=${encodeURIComponent(playStore)};end`;
}

// Desktop Interaction Modal for Banking DeepLinks
function openDesktopDeeplinkModal(config, bank, account, amount, memo) {
  const modal = document.getElementById('deeplinkModal');
  const target = document.getElementById('deeplinkModalTarget');
  const closeBtn = document.getElementById('btnCloseDeeplinkModal');
  if (!modal || !target) return;

  const bin = (bank && bank.bin) || config.bin || '970422';
  const amt = amount || 0;
  const mem = memo || '';
  const formattedAmt = amt > 0 ? Number(amt).toLocaleString('vi-VN') + ' VND' : 'Tùy chọn';
  const logoUrl = getBankLogoUrl(config.bankCode || (bank && bank.code) || 'MB');
  const deepUrl = generateBankDeeplinkUrl(config.appId, bank || config, account, amt, mem, true);
  const webUrl = webBankingUrls[(config.appId || '').toLowerCase()] || webBankingUrls[(config.bankCode || '').toLowerCase()];

  // Generate clean QR code thumbnail for modal
  const modalPayload = buildVietQrPayload(bin, account, amt, mem, state.accountName, state.serviceType);
  const modalSvg = generateOfficialVectorSvg('qr_only', modalPayload, bank || config, account, amt, mem, state.accountName, 'M', 'none');

  target.innerHTML = `
    <div style="display: flex; align-items: center; gap: 14px; margin-bottom: 16px; padding-bottom: 14px; border-bottom: 1px solid var(--border);">
      <img src="${logoUrl}" alt="${config.appName}" style="width: 44px; height: 44px; object-fit: contain; border-radius: 8px; background: #ffffff; padding: 4px; border: 1px solid var(--border-strong);" onerror="this.src='./assets/brand/vietqr.png'"/>
      <div>
        <h3 style="font-size: 16px; font-weight: 800; color: var(--navy); margin-bottom: 2px;">Khởi Chạy Ứng Dụng ${config.appName}</h3>
        <p style="font-size: 12px; color: var(--ink-soft);">${config.bankName || config.bankCode || ''}</p>
      </div>
    </div>

    <div style="background: var(--surface-subtle); border: 1px solid var(--border); border-radius: 8px; padding: 12px; margin-bottom: 16px; font-size: 12px; color: var(--ink-soft); line-height: 1.5;">
      💡 Bạn đang thao tác trên <strong>Máy tính (Desktop)</strong>. Ứng dụng ngân hàng được cài trên điện thoại di động. Hãy mở app <strong>${config.appName}</strong> trên điện thoại và quét mã QR này:
    </div>

    <div style="display: flex; gap: 16px; align-items: center; margin-bottom: 18px; flex-wrap: wrap;">
      <div style="background: #ffffff; padding: 8px; border: 1px solid var(--border); border-radius: 10px; width: 140px; height: 140px; display: flex; align-items: center; justify-content: center; box-shadow: var(--shadow-sm); flex-shrink: 0;">
        <div style="width: 124px; height: 124px;">${modalSvg}</div>
      </div>
      <div style="flex: 1; min-width: 220px; display: flex; flex-direction: column; gap: 8px; font-size: 12px;">
        <div style="display: flex; justify-content: space-between; align-items: center; background: #ffffff; border: 1px solid var(--border); border-radius: 6px; padding: 6px 10px;">
          <div>
            <span style="color: var(--ink-faint); font-size: 11px;">STK:</span>
            <strong style="color: var(--navy); margin-left: 4px; font-family: var(--font-mono);">${account}</strong>
          </div>
          <button class="btn btn-secondary btn-sm" id="btnModalCopyAcc">Copy STK</button>
        </div>

        <div style="display: flex; justify-content: space-between; align-items: center; background: #ffffff; border: 1px solid var(--border); border-radius: 6px; padding: 6px 10px;">
          <div>
            <span style="color: var(--ink-faint); font-size: 11px;">Số tiền:</span>
            <strong style="color: var(--success); margin-left: 4px;">${formattedAmt}</strong>
          </div>
          <button class="btn btn-secondary btn-sm" id="btnModalCopyAmt">Copy Tiền</button>
        </div>

        <div style="display: flex; justify-content: space-between; align-items: center; background: #ffffff; border: 1px solid var(--border); border-radius: 6px; padding: 6px 10px;">
          <div style="max-width: 160px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
            <span style="color: var(--ink-faint); font-size: 11px;">Nội dung:</span>
            <strong style="color: var(--navy); margin-left: 4px;">${mem || '(Trống)'}</strong>
          </div>
          <button class="btn btn-secondary btn-sm" id="btnModalCopyMemo">Copy ND</button>
        </div>
      </div>
    </div>

    <div style="display: flex; flex-direction: column; gap: 8px;">
      <div style="display: flex; gap: 8px;">
        <button class="btn btn-primary" style="flex: 1; font-size: 12px; justify-content: center;" id="btnModalCopyScheme">
          📋 Copy DeepLink Scheme
        </button>
        ${webUrl ? `<a href="${webUrl}" target="_blank" rel="noopener" class="btn btn-secondary" style="flex: 1; font-size: 12px; justify-content: center; text-decoration: none;">🌐 Mở Web Banking</a>` : ''}
      </div>

      <div style="display: flex; gap: 8px;">
        ${config.appStoreId ? `<a href="https://apps.apple.com/app/${config.appStoreId}" target="_blank" rel="noopener" class="btn btn-secondary btn-sm" style="flex: 1; justify-content: center; text-decoration: none; font-size: 11px;">🍎 App Store (iOS)</a>` : ''}
        ${config.androidPackage ? `<a href="https://play.google.com/store/apps/details?id=${config.androidPackage}" target="_blank" rel="noopener" class="btn btn-secondary btn-sm" style="flex: 1; justify-content: center; text-decoration: none; font-size: 11px;">🤖 Google Play (Android)</a>` : ''}
      </div>
    </div>
  `;

  document.getElementById('btnModalCopyAcc').onclick = () => {
    navigator.clipboard.writeText(String(account));
    showToast(`✅ Đã copy STK: ${account}`);
  };
  document.getElementById('btnModalCopyAmt').onclick = () => {
    navigator.clipboard.writeText(String(amt));
    showToast(`✅ Đã copy số tiền: ${amt}`);
  };
  document.getElementById('btnModalCopyMemo').onclick = () => {
    navigator.clipboard.writeText(String(mem));
    showToast(`✅ Đã copy nội dung: ${mem}`);
  };
  document.getElementById('btnModalCopyScheme').onclick = () => {
    navigator.clipboard.writeText(deepUrl);
    showToast(`✅ Đã copy DeepLink: ${deepUrl}`);
  };

  modal.classList.add('show');
  const closeModal = () => modal.classList.remove('show');
  if (closeBtn) closeBtn.onclick = closeModal;
  modal.onclick = (e) => {
    if (e.target === modal) closeModal();
  };
}

// Master DeepLink Launcher
function launchBankApp(appId, bank, account, amount, memo) {
  const config = findDeeplinkConfig(appId) || findDeeplinkConfig(bank) || {
    appId: typeof appId === 'string' ? appId : 'mb',
    appName: (bank && bank.shortName) || 'Ngân hàng',
    bankCode: (bank && bank.code) || 'MB',
    bin: (bank && bank.bin) || '970422',
    iosScheme: 'mbbank://',
    androidScheme: 'mbbank',
    androidPackage: 'com.mbmobile'
  };

  const bin = (bank && bank.bin) || config.bin || '970422';
  const amt = amount || 0;
  const mem = memo || '';
  const isIos = /iPhone|iPad|iPod/i.test(navigator.userAgent);
  const isAndroid = /Android/i.test(navigator.userAgent);
  const isMobile = isIos || isAndroid;

  // Auto copy account number to clipboard
  if (account) {
    try {
      navigator.clipboard.writeText(String(account));
    } catch (e) {}
  }

  // 1. Mobile devices (iOS & Android)
  if (isMobile) {
    const deepUrl = generateBankDeeplinkUrl(config.appId, bank || config, account, amt, mem, isIos);
    showToast(`🚀 Đang mở App ${config.appName}... (Đã copy STK: ${account})`);

    const start = Date.now();
    window.location.href = deepUrl;

    // Fallback if app not installed on iOS
    if (isIos && config.appStoreId) {
      setTimeout(() => {
        if (Date.now() - start < 2200) {
          if (confirm(`Ứng dụng ${config.appName} chưa được mở. Bạn có muốn tải từ App Store không?`)) {
            window.location.href = `https://apps.apple.com/app/${config.appStoreId}`;
          }
        }
      }, 1500);
    }
    return;
  }

  // 2. Desktop (PC / Laptop / Mac)
  openDesktopDeeplinkModal(config, bank || config, account, amt, mem);
}// ---------------------------------------------------------------------------
// 5. TOAST & NOTIFICATIONS
// ---------------------------------------------------------------------------
function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2800);
}

// ---------------------------------------------------------------------------
// 6. UI SETUP & RENDERING
// ---------------------------------------------------------------------------
document.addEventListener('DOMContentLoaded', async () => {
  // Load Datasets
  try {
    const banksRes = await fetch('./data/banks.json');
    banks = await banksRes.json();
    const deepRes = await fetch('./data/deeplinks.json');
    deeplinks = await deepRes.json();
  } catch (err) {
    console.warn('Dataset loading fallback:', err);
  }

  // Pre-select MBBank
  state.selectedBank = banks.find(b => b.code === 'MB') || banks[0] || {
    code: 'MB',
    bin: '970422',
    shortName: 'MBBank',
    name: 'Ngân hàng TMCP Quân đội',
    logo: './assets/banks/mb.png'
  };

  setupSidebar();
  setupBankCombobox();
  setupFormEvents();
  setupCenterToolbox();
  setupQuickDeeplinks();
  setupDeeplinksPane();
  setupScanner();
  setupVNPay();
  setupSdks();

  // Initial Render
  renderPreview();
  renderCodeSnippet();
});

// Sidebar & Topbar Handlers
function setupSidebar() {
  const sidebar = document.getElementById('appSidebar');
  const overlay = document.getElementById('sidebarOverlay');
  const btnToggle = document.getElementById('btnToggleSidebar');
  const btnMobile = document.getElementById('btnMobileMenu');
  const domainDisplay = document.getElementById('sidebarDomainDisplay');

  if (domainDisplay && window.location.hostname) {
    domainDisplay.textContent = window.location.hostname;
  }

  if (btnToggle && sidebar) {
    btnToggle.addEventListener('click', () => {
      sidebar.classList.toggle('collapsed');
      state.sidebarCollapsed = sidebar.classList.contains('collapsed');
    });
  }

  if (btnMobile && sidebar && overlay) {
    btnMobile.addEventListener('click', () => {
      sidebar.classList.toggle('mobile-open');
      overlay.classList.toggle('mobile-open');
    });
    overlay.addEventListener('click', () => {
      sidebar.classList.remove('mobile-open');
      overlay.classList.remove('mobile-open');
    });
  }

  // Sidebar Tab Navigation
  document.querySelectorAll('.nav-item-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      document.querySelectorAll('.nav-item-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');

      const pane = document.getElementById(target + 'Pane');
      if (pane) pane.classList.add('active');

      const breadcrumb = document.getElementById('breadcrumbCurrent');
      if (breadcrumb) {
        breadcrumb.textContent = btn.querySelector('.nav-title')?.textContent || 'VietQR Studio';
      }

      state.activeTab = target;
      if (sidebar && overlay) {
        sidebar.classList.remove('mobile-open');
        overlay.classList.remove('mobile-open');
      }
    });
  });

  // Ctrl+K Shortcut for search
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      const input = document.getElementById('sidebarSearchInput');
      if (input) input.focus();
    }
  });
}

// Custom Bank Combobox with Real Logos
function setupBankCombobox() {
  const trigger = document.getElementById('bankSelectTrigger');
  const popover = document.getElementById('bankDropdownPopover');
  const filterInput = document.getElementById('bankFilterInput');
  const itemsContainer = document.getElementById('bankItemsScroll');
  const filterPills = document.querySelectorAll('.bank-filter-pill');

  let currentCategory = 'all';

  function renderBankItems(query = '') {
    const q = query.trim().toLowerCase();
    const popularCodes = ['MB', 'VCB', 'TCB', 'BIDV', 'ICB', 'VPB', 'TPB', 'ACB', 'STB', 'HDB', 'SHB', 'VIB'];

    const filtered = banks.filter(b => {
      const matchText = (
        (b.code || '').toLowerCase().includes(q) ||
        (b.bin || '').includes(q) ||
        (b.shortName || '').toLowerCase().includes(q) ||
        (b.name || '').toLowerCase().includes(q)
      );

      if (!matchText) return false;

      if (currentCategory === 'popular') return popularCodes.includes(b.code);
      if (currentCategory === 'wallets') return ['MOMO', 'ZALOPAY', 'CAKE', 'TIMO', 'UBANK', 'VTLMONEY', 'VNPTMONEY'].includes(b.code);
      if (currentCategory === 'tmcp') return !['MOMO', 'ZALOPAY', 'VTLMONEY', 'VNPTMONEY'].includes(b.code);
      return true;
    });

    itemsContainer.innerHTML = '';
    filtered.forEach(b => {
      const logoUrl = getBankLogoUrl(b);
      const isSelected = state.selectedBank && state.selectedBank.bin === b.bin;

      const item = document.createElement('div');
      item.className = `bank-option-item ${isSelected ? 'selected' : ''}`;
      item.innerHTML = `
        <img class="bank-thumb" src="${logoUrl}" alt="${b.code}" onerror="this.src='./assets/brand/vietqr.png'"/>
        <div class="bank-option-meta">
          <div class="bank-option-title">
            <span>${b.shortName || b.code} (${b.code})</span>
            <span class="bank-meta-bin">BIN: ${b.bin}</span>
          </div>
          <div class="bank-option-desc">${b.name}</div>
        </div>
      `;

      item.addEventListener('click', () => {
        selectBank(b);
        popover.classList.remove('show');
        trigger.classList.remove('active');
      });

      itemsContainer.appendChild(item);
    });
  }

  function selectBank(b) {
    state.selectedBank = b;
    document.getElementById('selectedBankThumb').src = getBankLogoUrl(b);
    document.getElementById('selectedBankShort').textContent = `${b.shortName || b.code} (${b.code})`;
    document.getElementById('selectedBankBin').textContent = `BIN: ${b.bin}`;
    document.getElementById('selectedBankFull').textContent = b.name;

    renderPreview();
    updateFeaturedDeeplink();
    renderCodeSnippet();
  }

  if (trigger && popover) {
    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = popover.classList.contains('show');
      popover.classList.toggle('show', !isOpen);
      trigger.classList.toggle('active', !isOpen);
      if (!isOpen) {
        filterInput.value = '';
        renderBankItems();
        setTimeout(() => filterInput.focus(), 50);
      }
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('#bankCombobox')) {
        popover.classList.remove('show');
        trigger.classList.remove('active');
      }
    });

    filterInput.addEventListener('input', (e) => {
      renderBankItems(e.target.value);
    });

    filterPills.forEach(pill => {
      pill.addEventListener('click', () => {
        filterPills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        currentCategory = pill.dataset.filter;
        renderBankItems(filterInput.value);
      });
    });
  }
}

// Form Inputs & Template Selection
function setupFormEvents() {
  // Service Type switch (Account vs Card)
  document.querySelectorAll('#serviceTypeControl .seg-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#serviceTypeControl .seg-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.serviceType = btn.dataset.value;
      const label = document.getElementById('accountLabel');
      if (label) {
        label.textContent = state.serviceType === 'QRIBFTTC' ? 'Số Thẻ ATM / Napas (Card Number)' : 'Số Tài Khoản Thụ Hưởng (Account Number)';
      }
      renderPreview();
      renderCodeSnippet();
    });
  });

  // Account Input
  const accInput = document.getElementById('accountInput');
  if (accInput) {
    accInput.addEventListener('input', (e) => {
      state.accountNumber = e.target.value.trim();
      renderPreview();
      renderCodeSnippet();
    });
  }

  // Name Input
  const nameInput = document.getElementById('nameInput');
  if (nameInput) {
    nameInput.addEventListener('input', (e) => {
      state.accountName = e.target.value;
      renderPreview();
      renderCodeSnippet();
    });
  }

  // Amount Input
  const amtInput = document.getElementById('amountInput');
  const wordsDiv = document.getElementById('amountWords');
  if (amtInput) {
    amtInput.addEventListener('input', (e) => {
      const val = parseInt(e.target.value.replace(/[^0-9]/g, ''), 10) || 0;
      state.amount = val;
      if (wordsDiv) {
        wordsDiv.textContent = val > 0 ? numberToVietnameseWords(val) : 'Chưa nhập số tiền (QR động)';
      }
      renderPreview();
      renderCodeSnippet();
    });
  }

  // Memo Input
  const memoInput = document.getElementById('memoInput');
  if (memoInput) {
    memoInput.addEventListener('input', (e) => {
      state.memo = e.target.value;
      renderPreview();
      renderCodeSnippet();
    });
  }

  // Template Cards Click
  document.querySelectorAll('.template-card').forEach(card => {
    card.addEventListener('click', () => {
      document.querySelectorAll('.template-card').forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      state.template = card.dataset.template;
      renderPreview();
      renderCodeSnippet();
    });
  });

  // Error Correction Level
  const ecSelect = document.getElementById('selectEcLevel');
  if (ecSelect) {
    ecSelect.addEventListener('change', (e) => {
      state.ecLevel = e.target.value;
      renderPreview();
    });
  }

  // Center Logo Type
  const logoSelect = document.getElementById('selectCenterLogo');
  const fileInput = document.getElementById('customLogoFileInput');
  if (logoSelect) {
    logoSelect.addEventListener('change', (e) => {
      state.centerLogoType = e.target.value;
      if (state.centerLogoType === 'custom' && fileInput) {
        fileInput.click();
      } else {
        renderPreview();
      }
    });
  }

  if (fileInput) {
    fileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (evt) => {
          state.customLogoDataUrl = evt.target.result;
          renderPreview();
        };
        reader.readAsDataURL(file);
      }
    });
  }
}

// Center QR Image Toolbox
function setupCenterToolbox() {
  // Download SVG
  const btnSvg = document.getElementById('btnDownloadSvg');
  if (btnSvg) {
    btnSvg.addEventListener('click', () => {
      const svgEl = document.querySelector('#qrPreviewContainer svg');
      if (!svgEl) return;
      const svgData = new XMLSerializer().serializeToString(svgEl);
      const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `VietQR_${state.selectedBank ? state.selectedBank.code : 'BANK'}_${state.accountNumber}_${state.template}.svg`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('✅ Đã tải file Vector SVG thành công!');
    });
  }

  // Download PNG HD
  const btnPng = document.getElementById('btnDownloadPng');
  if (btnPng) {
    btnPng.addEventListener('click', () => {
      renderHighResCanvas((canvas) => {
        const url = canvas.toDataURL('image/png');
        const a = document.createElement('a');
        a.href = url;
        a.download = `VietQR_${state.selectedBank ? state.selectedBank.code : 'BANK'}_${state.accountNumber}_${state.template}.png`;
        a.click();
        showToast('✅ Đã tải ảnh PNG HD thành công!');
      });
    });
  }

  // Copy Image directly to Clipboard
  const btnCopyImg = document.getElementById('btnCopyImage');
  if (btnCopyImg) {
    btnCopyImg.addEventListener('click', () => {
      renderHighResCanvas((canvas) => {
        canvas.toBlob(async (blob) => {
          try {
            if (navigator.clipboard && navigator.clipboard.write) {
              await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
              showToast('✅ Đã copy ảnh vào Clipboard! Bạn có thể dán (Ctrl+V) vào Zalo, Word, Docs...');
            } else {
              throw new Error('Clipboard API not fully supported');
            }
          } catch (err) {
            // Fallback: copy base64
            navigator.clipboard.writeText(canvas.toDataURL('image/png'));
            showToast('Đã copy chuỗi Base64 Data URL của ảnh vào bộ nhớ tạm!');
          }
        });
      });
    });
  }

  // Copy Base64
  const btnCopyB64 = document.getElementById('btnCopyBase64');
  if (btnCopyB64) {
    btnCopyB64.addEventListener('click', () => {
      renderHighResCanvas((canvas) => {
        navigator.clipboard.writeText(canvas.toDataURL('image/png'));
        showToast('✅ Đã sao chép Base64 Data URL vào bộ nhớ tạm!');
      });
    });
  }

  // Copy EMVCo Payload
  const btnPayload = document.getElementById('btnCopyPayload');
  if (btnPayload) {
    btnPayload.addEventListener('click', () => {
      navigator.clipboard.writeText(state.rawPayload);
      showToast('✅ Đã sao chép chuỗi mã hóa EMVCo gốc!');
    });
  }

  // Copy Quicklink URL
  const btnQuicklink = document.getElementById('btnCopyQuicklink');
  if (btnQuicklink) {
    btnQuicklink.addEventListener('click', () => {
      const qlUrl = buildCurrentQuicklinkUrl();
      navigator.clipboard.writeText(qlUrl);
      showToast('✅ Đã sao chép link ảnh QuickLink tự host!');
    });
  }

  // Quicklink Host Select
  const hostSelect = document.getElementById('quicklinkHostSelect');
  if (hostSelect) {
    hostSelect.addEventListener('change', (e) => {
      state.quicklinkHost = e.target.value;
      updateQuicklinkDisplay();
    });
  }

  // Lightbox Zoom Modal
  const btnZoom = document.getElementById('btnZoomModal');
  const modal = document.getElementById('lightboxModal');
  const closeBtn = document.getElementById('btnCloseLightbox');
  const target = document.getElementById('lightboxTarget');

  if (btnZoom && modal && target) {
    btnZoom.addEventListener('click', () => {
      const svgEl = document.querySelector('#qrPreviewContainer svg');
      if (svgEl) {
        target.innerHTML = svgEl.outerHTML;
        modal.classList.add('show');
      }
    });

    closeBtn.addEventListener('click', () => modal.classList.remove('show'));
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('show');
    });
  }
}

// Convert current SVG into high-res Canvas
function renderHighResCanvas(callback) {
  const svgEl = document.querySelector('#qrPreviewContainer svg');
  if (!svgEl) return;

  const svgData = new XMLSerializer().serializeToString(svgEl);
  const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const img = new Image();

  img.onload = () => {
    const canvas = document.createElement('canvas');
    const scale = 2; // 2x HD resolution
    canvas.width = (svgEl.viewBox.baseVal.width || 540) * scale;
    canvas.height = (svgEl.viewBox.baseVal.height || 640) * scale;

    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);
    callback(canvas);
  };
  img.src = url;
}

// Quick Deeplinks Section in Generator
function setupQuickDeeplinks() {
  const grid = document.getElementById('quickDeeplinkGrid');
  const featuredBtn = document.getElementById('btnFeaturedDeeplink');
  const copyBtn = document.getElementById('btnCopyActiveDeeplink');

  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      const b = state.selectedBank ? state.selectedBank.code.toLowerCase() : 'mb';
      const isIos = /iPhone|iPad|iPod/i.test(navigator.userAgent);
      const link = generateBankDeeplinkUrl(b, state.selectedBank, state.accountNumber, state.amount, state.memo, isIos);
      navigator.clipboard.writeText(link);
      showToast(`✅ Đã sao chép DeepLink: ${link}`);
    });
  }

  if (featuredBtn) {
    featuredBtn.addEventListener('click', () => {
      const b = state.selectedBank ? state.selectedBank.code.toLowerCase() : 'mb';
      launchBankApp(b, state.selectedBank, state.accountNumber, state.amount, state.memo);
    });
  }

  if (grid) {
    const topApps = [
      { id: 'vcb', name: 'VCB Digibank', logo: './assets/banks/vcb.png' },
      { id: 'mb', name: 'MB Bank', logo: './assets/banks/mb.png' },
      { id: 'tcb', name: 'Techcombank', logo: './assets/banks/tcb.png' },
      { id: 'bidv', name: 'BIDV Smart', logo: './assets/banks/bidv.png' },
      { id: 'icb', name: 'VietinBank', logo: './assets/banks/icb.png' },
      { id: 'vpb', name: 'VPBank NEO', logo: './assets/banks/vpb.png' },
      { id: 'momo', name: 'Ví MoMo', logo: './assets/banks/momo.png' },
      { id: 'zalopay', name: 'ZaloPay', logo: './assets/banks/zalopay.png' }
    ];

    grid.innerHTML = '';
    topApps.forEach(app => {
      const btn = document.createElement('a');
      btn.className = 'btn-deeplink-app';
      btn.innerHTML = `
        <img src="${app.logo}" alt="${app.name}" onerror="this.src='./assets/brand/vietqr.png'"/>
        <span>${app.name}</span>
      `;
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        launchBankApp(app.id, state.selectedBank, state.accountNumber, state.amount, state.memo);
      });
      grid.appendChild(btn);
    });
  }
}

function updateFeaturedDeeplink() {
  const label = document.getElementById('featuredDeeplinkText');
  const b = state.selectedBank;
  if (label && b) {
    label.textContent = `Mở Trên App ${b.shortName || b.code} (Tự Điền STK & Số Tiền)`;
  }
  updateQuicklinkDisplay();
}


// Deeplinks Pane (45+ Bank Apps Grid)
function setupDeeplinksPane() {
  const grid = document.getElementById('deeplinkGrid');
  if (!grid || !deeplinks || !deeplinks.length) return;

  grid.innerHTML = '';
  deeplinks.forEach(dl => {
    const card = document.createElement('div');
    card.className = 'tool-card';
    card.style.display = 'flex';
    card.style.flexDirection = 'column';
    card.style.justifyContent = 'space-between';
    card.style.padding = '14px';

    const logoUrl = getBankLogoUrl(dl.bankCode);
    const hasAutofill = dl.autofill;
    const hasVietQR = dl.supportVietQR;

    card.innerHTML = `
      <div>
        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 8px;">
          <img src="${logoUrl}" alt="${dl.appName}" style="width: 38px; height: 38px; border-radius: 8px; object-fit: contain; background: #ffffff; padding: 3px; border: 1px solid var(--border-subtle);" onerror="this.src='./assets/brand/vietqr.png'"/>
          <div style="flex: 1; min-width: 0;">
            <div style="font-weight: 700; font-size: 0.9rem; color: var(--text-heading); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${dl.appName}</div>
            <div style="font-size: 0.72rem; color: var(--text-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${dl.bankName || dl.bankCode}</div>
          </div>
        </div>
        <div style="display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 12px;">
          ${hasVietQR ? '<span class="status-badge live" style="font-size: 0.65rem;">VietQR</span>' : ''}
          ${hasAutofill ? '<span class="status-badge" style="font-size: 0.65rem; background: var(--info-soft); color: var(--info); border-color: rgba(23,92,211,0.25);">Autofill</span>' : ''}
          <span style="font-size: 0.65rem; color: var(--text-muted); font-family: var(--font-mono);">${dl.bin || dl.bankCode}</span>
        </div>
      </div>
      <div style="display: flex; gap: 8px;">
        <button class="btn btn-secondary btn-sm" style="flex: 1; font-size: 0.75rem; justify-content: center;" title="Sao chép URI Scheme">
          📋 Copy Scheme
        </button>
        <button class="btn btn-primary btn-sm" style="flex: 1; font-size: 0.75rem; justify-content: center;" title="Mở ứng dụng ngay">
          🚀 Mở App
        </button>
      </div>
    `;

    const copyBtn = card.querySelectorAll('button')[0];
    const openBtn = card.querySelectorAll('button')[1];

    copyBtn.addEventListener('click', () => {
      const isIos = /iPhone|iPad|iPod/i.test(navigator.userAgent);
      const scheme = generateBankDeeplinkUrl(dl.appId, dl, state.accountNumber, state.amount, state.memo, isIos);
      navigator.clipboard.writeText(scheme);
      showToast(`✅ Đã copy Scheme: ${scheme}`);
    });

    openBtn.addEventListener('click', () => {
      launchBankApp(dl.appId, dl, state.accountNumber, state.amount, state.memo);
    });

    grid.appendChild(card);
  });
}

function updateQuicklinkDisplay() {
  const display = document.getElementById('quicklinkFullUrlDisplay');
  if (display) {
    display.textContent = buildCurrentQuicklinkUrl();
  }
}

// Render Vector Preview Card
function renderPreview() {
  const container = document.getElementById('qrPreviewContainer');
  if (!container) return;

  const bin = state.selectedBank ? state.selectedBank.bin : '970422';
  state.rawPayload = buildVietQrPayload(
    bin,
    state.accountNumber,
    state.amount,
    state.memo,
    state.accountName,
    state.serviceType
  );

  const svg = generateOfficialVectorSvg(
    state.template,
    state.rawPayload,
    state.selectedBank,
    state.accountNumber,
    state.amount,
    state.memo,
    state.accountName,
    state.ecLevel,
    state.centerLogoType,
    state.customLogoDataUrl
  );

  container.innerHTML = svg;
  updateQuicklinkDisplay();
}

// ---------------------------------------------------------------------------
// 7. SCANNER & EMVCO DECODER TAB
// ---------------------------------------------------------------------------
function setupScanner() {
  const dropzone = document.getElementById('dropzone');
  const fileInput = document.getElementById('scannerFileInput');
  if (!dropzone || !fileInput) return;

  dropzone.addEventListener('click', () => fileInput.click());

  dropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropzone.classList.add('dragover');
  });

  dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));

  dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.classList.remove('dragover');
    if (e.dataTransfer.files.length > 0) {
      processQrImageFile(e.dataTransfer.files[0]);
    }
  });

  fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
      processQrImageFile(e.target.files[0]);
    }
  });

  // Global Paste (Ctrl+V) listener
  document.addEventListener('paste', (e) => {
    const items = (e.clipboardData || e.originalEvent.clipboardData).items;
    for (const item of items) {
      if (item.kind === 'file' && item.type.startsWith('image/')) {
        processQrImageFile(item.getAsFile());
        break;
      }
    }
  });
}

function processQrImageFile(file) {
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);

      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imgData.data, imgData.width, imgData.height);

      if (code && code.data) {
        const decoded = decodeVietQrPayload(code.data);
        displayDecodedResults(decoded, code.data);
        showToast('✅ Đã giải mã thành công!');
      } else {
        alert('Không tìm thấy mã QR hợp lệ trong ảnh tải lên.');
      }
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function displayDecodedResults(d, raw) {
  const resContainer = document.getElementById('decodeResultContainer');
  if (!resContainer) return;

  resContainer.style.display = 'block';
  document.getElementById('resValid').innerHTML = d.isValid
    ? '<span style="color: var(--accent-emerald); font-weight: bold;">✓ Hợp lệ (CRC: ' + d.rawCrc + ')</span>'
    : '<span style="color: var(--accent-rose); font-weight: bold;">✕ Sai Checksum (CRC: ' + d.rawCrc + ')</span>';

  document.getElementById('resBank').textContent = d.bankInfo ? `${d.bankInfo.name} (${d.bankInfo.code}) - BIN: ${d.bankInfo.bin}` : (d.bin || 'Chưa rõ');
  document.getElementById('resAccount').textContent = d.account || '---';
  document.getElementById('resService').textContent = d.serviceType === 'QRIBFTTC' ? 'Số Thẻ (QRIBFTTC)' : 'Số Tài Khoản (QRIBFTTA)';
  document.getElementById('resName').textContent = d.name || '---';
  document.getElementById('resAmount').textContent = d.amount ? Number(d.amount).toLocaleString('vi-VN') + ' VND' : 'Mã tĩnh (Không cố định tiền)';
  document.getElementById('resMemo').textContent = d.memo || '---';
  document.getElementById('resRaw').textContent = raw;
}

// ---------------------------------------------------------------------------
// 8. VNPAY GATEWAY TAB
// ---------------------------------------------------------------------------
function setupVNPay() {
  const btn = document.getElementById('btnGenVnpayUrl');
  if (!btn) return;

  btn.addEventListener('click', async () => {
    const tmn = document.getElementById('vnpTmn').value.trim();
    const secret = document.getElementById('vnpSecret').value.trim();
    const amount = parseInt(document.getElementById('vnpAmount').value, 10) * 100;
    const bankCode = document.getElementById('vnpBankCode').value;
    const orderInfo = document.getElementById('vnpOrderInfo').value.trim();

    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const createDate = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;

    const params = {
      vnp_Version: '2.1.0',
      vnp_Command: 'pay',
      vnp_TmnCode: tmn,
      vnp_Amount: amount,
      vnp_CreateDate: createDate,
      vnp_CurrCode: 'VND',
      vnp_IpAddr: '127.0.0.1',
      vnp_Locale: 'vn',
      vnp_OrderInfo: orderInfo,
      vnp_OrderType: 'other',
      vnp_ReturnUrl: 'https://vietqr-core-sdk.hitechcloud.vn/vnpay_return',
      vnp_TxnRef: 'DH' + Date.now()
    };

    if (bankCode) params.vnp_BankCode = bankCode;

    const sortedKeys = Object.keys(params).sort();
    const signData = sortedKeys.map(k => `${encodeURIComponent(k)}=${encodeURIComponent(params[k])}`).join('&');

    const secureHash = await hmacSha512(secret, signData);
    const finalUrl = `https://sandbox.vnpayment.vn/paymentv2/vpcpay.html?${signData}&vnp_SecureHash=${secureHash}`;

    document.getElementById('vnpayUrlResult').value = finalUrl;
    showToast('✅ Đã tạo URL thanh toán VNPay 2.1.0!');
  });
}

async function hmacSha512(key, message) {
  const encoder = new TextEncoder();
  const keyData = encoder.encode(key);
  const msgData = encoder.encode(message);

  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    keyData,
    { name: 'HMAC', hash: 'SHA-512' },
    false,
    ['sign']
  );

  const signature = await crypto.subtle.sign('HMAC', cryptoKey, msgData);
  const hashArray = Array.from(new Uint8Array(signature));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// ---------------------------------------------------------------------------
// 9. POLYGLOT SDKS CODE SNIPPET TAB
// ---------------------------------------------------------------------------
function setupSdks() {
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.lang-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.currentLang = btn.dataset.lang;
      renderCodeSnippet();
    });
  });
}

function renderCodeSnippet() {
  const pre = document.getElementById('codeSnippetPre');
  if (!pre) return;

  const b = state.selectedBank ? state.selectedBank.code : 'MB';
  const acc = state.accountNumber;
  const amt = state.amount || 50000;
  const memo = state.memo || 'DON HANG 101';
  const name = state.accountName || 'NGUYEN VAN A';
  const baseUrl = getQuicklinkBaseUrl();

  let code = '';
  switch (state.currentLang) {
    case 'nodejs':
      code = `import { VietQR, QuickLink } from '@vietqr/core-sdk';

// 1. Tạo chuỗi chuẩn EMVCo TLV (NAPAS 247)
const payload = VietQR.build({
  bank: '${b}',
  account: '${acc}',
  amount: ${amt},
  memo: '${memo}',
  accountName: '${name}'
});
console.log('Payload:', payload);

// 2. Tạo link SVG/PNG tự động render vector (Self-Hosted)
const ql = QuickLink.create('${b}', '${acc}')
  .setAmount(${amt})
  .setMemo('${memo}')
  .setTemplate('${state.template}');

const svgUrl = ql.toSvgUrl('${baseUrl}');
console.log('SVG URL:', svgUrl);`;
      break;

    case 'python':
      code = `from vietqr import VietQR

# Tạo mã VietQR chuẩn EMVCo
qr = (
    VietQR.create("${b}", "${acc}")
    .with_amount(${amt})
    .with_memo("${memo}")
    .with_account_name("${name}")
)

payload = qr.build()
print("Payload:", payload)

# Xuất link SVG/PNG vector
svg_url = qr.to_svg_url("${state.template}", "${baseUrl}")
print("SVG:", svg_url)`;
      break;

    case 'golang':
      code = `package main

import (
    "fmt"
    "github.com/hitechcloudvn/vietqr-core-sdk/sdks/golang"
)

func main() {
    req := vietqr.VietQrRequest{
        BankBinOrCode: "${b}",
        AccountNumber: "${acc}",
        Amount:        ${amt},
        Memo:          "${memo}",
        AccountName:   "${name}",
    }

    payload, err := vietqr.Build(req)
    if err != nil {
        panic(err)
    }
    fmt.Println("VietQR EMVCo:", payload)
}`;
      break;

    case 'php':
      code = `<?php
require_once 'vendor/autoload.php';

use VietQR\\VietQR;

$qr = VietQR::create('${b}', '${acc}')
    ->withAmount(${amt})
    ->withMemo('${memo}')
    ->withAccountName('${name}');

$payload = $qr->build();
echo "Payload: " . $payload . PHP_EOL;

$svgUrl = $qr->toSvgUrl('${state.template}', '${baseUrl}');
echo "SVG URL: " . $svgUrl;`;
      break;

    case 'csharp':
      code = `using System;
using VietQR.Core;

class Program
{
    static void Main()
    {
        var qr = VietQR.Core.VietQR.Create("${b}", "${acc}")
            .WithAmount(${amt})
            .WithMemo("${memo}")
            .WithAccountName("${name}");

        string payload = qr.Build();
        Console.WriteLine($"EMVCo Payload: {payload}");

        string svgUrl = qr.ToSvgUrl("${state.template}", "${baseUrl}");
        Console.WriteLine($"SVG URL: {svgUrl}");
    }
}`;
      break;

    case 'rust':
      code = `use vietqr::{build_payload, VietQrRequest};

fn main() {
    let req = VietQrRequest::new("${b}", "${acc}")
        .amount(${amt})
        .memo("${memo}")
        .account_name("${name}");

    let payload = build_payload(&req).unwrap();
    println!("VietQR Payload: {}", payload);
}`;
      break;

    case 'curl':
      code = `# 1. Tạo mã QR qua REST API
curl -X POST ${baseUrl}/api/v1/generate \\
  -H "Content-Type: application/json" \\
  -d '{
    "bank": "${b}",
    "account": "${acc}",
    "amount": ${amt},
    "memo": "${memo}",
    "account_name": "${name}",
    "template": "${state.template}"
  }'

# 2. Hoặc lấy ảnh SVG trực tiếp
curl "${baseUrl}/image/${state.selectedBank ? state.selectedBank.bin : '970422'}-${acc}-${state.template}.svg?amount=${amt}&addInfo=${encodeURIComponent(memo)}" -o qr.svg`;
      break;
  }

  pre.textContent = code;
}
