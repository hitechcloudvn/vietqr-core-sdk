"""
FastAPI Router Integration for VietQR
"""
from typing import Optional
from .. import VietQR
from ..banks import get_all_banks
from ..quicklink import generate_quicklink
from ..deeplink import get_all_deeplinks, generate_deeplink

def get_vietqr_router(
    default_bank: Optional[str] = None,
    default_account: Optional[str] = None,
    default_account_name: Optional[str] = None,
    gateway_url: str = "https://vietqr.net"
):
    try:
        from fastapi import APIRouter, Query, HTTPException
        from pydantic import BaseModel
    except ImportError:
        raise ImportError("FastAPI and Pydantic are required to use get_vietqr_router. Install via `pip install fastapi pydantic`")

    router = APIRouter(prefix="/vietqr", tags=["VietQR"])

    class QrRequest(BaseModel):
        bank: Optional[str] = None
        account: Optional[str] = None
        amount: Optional[int] = 0
        memo: Optional[str] = None
        account_name: Optional[str] = None

    @router.get("/banks")
    def list_banks():
        return get_all_banks()

    @router.post("/generate")
    def generate_qr(req: QrRequest):
        target_bank = req.bank or default_bank
        target_acc = req.account or default_account
        if not target_bank or not target_acc:
            raise HTTPException(status_code=400, detail="Missing bank or account")

        vietqr = VietQR.create(target_bank, target_acc)
        if req.amount and req.amount > 0:
            vietqr.with_amount(req.amount)
        if req.memo:
            vietqr.with_memo(req.memo)
        if req.account_name or default_account_name:
            vietqr.with_account_name(req.account_name or default_account_name)

        return {"qr_code": vietqr.build(), "success": True}

    @router.get("/quicklink")
    def quicklink(
        bank: Optional[str] = None,
        account: Optional[str] = None,
        amount: int = 0,
        memo: Optional[str] = None,
        template: str = "compact2"
    ):
        target_bank = bank or default_bank
        target_acc = account or default_account
        if not target_bank or not target_acc:
            raise HTTPException(status_code=400, detail="Missing bank or account")

        url = generate_quicklink(
            bank=target_bank,
            account=target_acc,
            template=template,
            amount=amount,
            memo=memo,
            base_url=gateway_url
        )
        return {"url": url, "success": True}

    return router
