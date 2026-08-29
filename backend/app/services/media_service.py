"""Cloudinary signed-upload helper. The backend NEVER proxies binary uploads —
it only signs the request; the browser uploads directly to Cloudinary. See
docs/ARCHITECTURE.md#mediastorage-architecture and docs/SECURITY.md."""
import time

import cloudinary
import cloudinary.utils

from app.core.config import settings

_configured = False


def _ensure_configured() -> None:
    global _configured
    if _configured:
        return
    cloudinary.config(
        cloud_name=settings.cloudinary_cloud_name,
        api_key=settings.cloudinary_api_key,
        api_secret=settings.cloudinary_api_secret,
        secure=True,
    )
    _configured = True


def sign_upload(folder: str = "portfolio") -> dict:
    """Returns the params + signature the browser needs to upload directly to
    Cloudinary. The API secret never leaves the server."""
    _ensure_configured()
    timestamp = int(time.time())
    params_to_sign = {"timestamp": timestamp, "folder": folder}
    signature = cloudinary.utils.api_sign_request(params_to_sign, settings.cloudinary_api_secret)
    return {
        "timestamp": timestamp,
        "signature": signature,
        "api_key": settings.cloudinary_api_key,
        "cloud_name": settings.cloudinary_cloud_name,
        "folder": folder,
    }


def destroy_asset(public_id: str, resource_type: str = "image") -> None:
    _ensure_configured()
    cloudinary.uploader.destroy(public_id, resource_type=resource_type)
