"""
VietQR Web Framework Integrations (FastAPI, Flask, Django)
"""
from .fastapi import get_vietqr_router
from .flask import get_vietqr_blueprint

__all__ = ["get_vietqr_router", "get_vietqr_blueprint"]
