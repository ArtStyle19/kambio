import uuid
from pathlib import Path

from fastapi import HTTPException, UploadFile
from PIL import Image

UPLOAD_DIR = Path("static/uploads")
ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}
MAX_SIZE_BYTES = 5 * 1024 * 1024  # 5 MB
MAX_WIDTH = 1280


def _validate_extension(filename: str) -> str:
    ext = Path(filename).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail=f"Tipo de archivo no permitido: {ext}")
    return ext


async def save_image(file: UploadFile) -> str:
    ext = _validate_extension(file.filename or "upload.jpg")
    content = await file.read()
    if len(content) > MAX_SIZE_BYTES:
        raise HTTPException(status_code=400, detail="La imagen no puede superar 5 MB")

    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    filename = f"{uuid.uuid4()}{ext}"
    dest = UPLOAD_DIR / filename

    from io import BytesIO

    img = Image.open(BytesIO(content))
    if img.mode not in ("RGB", "RGBA"):
        img = img.convert("RGB")
    if img.width > MAX_WIDTH:
        ratio = MAX_WIDTH / img.width
        new_height = int(img.height * ratio)
        img = img.resize((MAX_WIDTH, new_height), Image.LANCZOS)

    save_format = "JPEG" if ext in (".jpg", ".jpeg") else ext.lstrip(".").upper()
    if save_format == "WEBP":
        save_format = "WEBP"
    img.save(dest, format=save_format, quality=85, optimize=True)

    return f"/static/uploads/{filename}"
