#!/usr/bin/env python3
"""
VietQR Command Line Interface (CLI)
Standard NAPAS 247 & EMVCo QR Code generator & validator
"""

import sys
import argparse
from . import VietQR, verify_crc
from .banks import get_all_banks, find_bank, normalize_to_bin
from .quicklink import generate_quicklink
from .deeplink import get_all_deeplinks, find_deeplink_app, generate_deeplink

def main():
    parser = argparse.ArgumentParser(
        prog="vietqr",
        description="VietQR Core CLI - Standard NAPAS 247 & EMVCo Payment QR Generator"
    )
    subparsers = parser.add_subparsers(dest="command", help="Sub-commands")

    # Command: generate
    gen_parser = subparsers.add_parser("generate", help="Generate EMVCo QR code string")
    gen_parser.add_argument("-b", "--bank", required=True, help="Bank code or BIN (e.g. MB, 970422)")
    gen_parser.add_argument("-a", "--account", required=True, help="Beneficiary account number")
    gen_parser.add_argument("-m", "--amount", type=int, default=0, help="Amount in VND")
    gen_parser.add_argument("-t", "--memo", default="", help="Payment description / memo")
    gen_parser.add_argument("-n", "--name", default="", help="Beneficiary account name")

    # Command: verify
    ver_parser = subparsers.add_parser("verify", help="Verify EMVCo QR code CRC16")
    ver_parser.add_argument("payload", help="EMVCo QR code payload string to verify")

    # Command: quicklink
    ql_parser = subparsers.add_parser("quicklink", help="Generate visual QuickLink image URL")
    ql_parser.add_argument("-b", "--bank", required=True, help="Bank code or BIN")
    ql_parser.add_argument("-a", "--account", required=True, help="Account number")
    ql_parser.add_argument("-m", "--amount", type=int, default=0, help="Amount in VND")
    ql_parser.add_argument("-t", "--memo", default="", help="Payment memo")
    ql_parser.add_argument("--template", default="compact2", help="Template: compact, compact2, qr_only, standee, sepay")
    ql_parser.add_argument("--domain", default="https://vietqr.net", help="Base domain of gateway")

    # Command: banks
    bank_parser = subparsers.add_parser("banks", help="List or search Vietnamese banks")
    bank_parser.add_argument("-q", "--query", default="", help="Search query (e.g. VCB, MB, Techcombank)")

    # Command: deeplink
    dl_parser = subparsers.add_parser("deeplink", help="Generate mobile banking app deeplink")
    dl_parser.add_argument("-b", "--bank", required=True, help="Beneficiary bank BIN")
    dl_parser.add_argument("-a", "--account", required=True, help="Account number")
    dl_parser.add_argument("--app", required=True, help="Target app ID (e.g. mb, vcb, vpb, tcb)")
    dl_parser.add_argument("-m", "--amount", type=int, default=0, help="Amount")
    dl_parser.add_argument("-t", "--memo", default="", help="Memo")
    dl_parser.add_argument("--ios", action="store_true", help="Generate for iOS URL scheme")

    args = parser.parse_args()

    if args.command == "generate":
        qr = VietQR.create(args.bank, args.account)
        if args.amount > 0:
            qr.with_amount(args.amount)
        if args.memo:
            qr.with_memo(args.memo)
        if args.name:
            qr.with_account_name(args.name)
        payload = qr.build()
        print(payload)

    elif args.command == "verify":
        is_valid = verify_crc(args.payload)
        if is_valid:
            print("VALID: CRC16 checksum verified successfully.")
            sys.exit(0)
        else:
            print("INVALID: Checksum mismatch or corrupted payload.", file=sys.stderr)
            sys.exit(1)

    elif args.command == "quicklink":
        url = generate_quicklink(
            bank=args.bank,
            account=args.account,
            template=args.template,
            amount=args.amount,
            memo=args.memo,
            base_url=args.domain
        )
        print(url)

    elif args.command == "banks":
        banks = get_all_banks()
        query = args.query.lower().strip()
        matched = [
            b for b in banks
            if not query or query in b.get("code", "").lower() or query in b.get("shortName", "").lower() or query in b.get("name", "").lower() or query in b.get("bin", "")
        ]
        print(f"{'BIN':<8} {'CODE':<10} {'SHORT NAME':<16} {'NAME'}")
        print("-" * 65)
        for b in matched:
            print(f"{b.get('bin'):<8} {b.get('code'):<10} {b.get('shortName'):<16} {b.get('name')}")

    elif args.command == "deeplink":
        link = generate_deeplink(
            app_id=args.app,
            bank=args.bank,
            account=args.account,
            amount=args.amount,
            memo=args.memo,
            for_ios=args.ios
        )
        print(link)

    else:
        parser.print_help()

if __name__ == "__main__":
    main()
