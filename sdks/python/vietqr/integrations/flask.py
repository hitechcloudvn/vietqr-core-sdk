"""
Flask Blueprint Integration for VietQR
"""
from typing import Optional
from .. import VietQR
from ..banks import get_all_banks
from ..quicklink import generate_quicklink
from ..deeplink import get_all_deeplinks, generate_deeplink

def get_vietqr_blueprint(
    name: str = "vietqr",
    default_bank: Optional[str] = None,
    default_account: Optional[str] = None,
    default_account_name: Optional[str] = None,
    gateway_url: str = "https://vietqr.net"
):
    try:
        from flask import Blueprint, request, jsonify
    except ImportError:
        raise ImportError("Flask is required to use get_vietqr_blueprint. Install via `pip install flask`")

    bp = Blueprint(name, __name__, url_prefix="/vietqr")

    @bp.route("/banks", methods=["GET"])
    def list_banks():
        return jsonify(get_all_banks())

    @bp.route("/generate", methods=["POST", "GET"])
    def generate_qr():
        data = request.get_json(silent=True) or request.args
        target_bank = data.get("bank") or default_bank
        target_acc = data.get("account") or default_account
        if not target_bank or not target_acc:
            return jsonify({"error": "Missing bank or account"}), 400

        amount = int(data.get("amount", 0))
        memo = data.get("memo")
        name = data.get("account_name") or default_account_name

        vietqr = VietQR.create(target_bank, target_acc)
        if amount > 0:
            vietqr.with_amount(amount)
        if memo:
            vietqr.with_memo(memo)
        if name:
            vietqr.with_account_name(name)

        return jsonify({"qr_code": vietqr.build(), "success": True})

    @bp.route("/quicklink", methods=["GET"])
    def quicklink():
        target_bank = request.args.get("bank") or default_bank
        target_acc = request.args.get("account") or default_account
        if not target_bank or not target_acc:
            return jsonify({"error": "Missing bank or account"}), 400

        amount = int(request.args.get("amount", 0))
        memo = request.args.get("memo")
        template = request.args.get("template", "compact2")

        url = generate_quicklink(
            bank=target_bank,
            account=target_acc,
            template=template,
            amount=amount,
            memo=memo,
            base_url=gateway_url
        )
        return jsonify({"url": url, "success": True})

    return bp
