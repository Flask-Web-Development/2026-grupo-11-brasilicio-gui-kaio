from uuid import UUID

from fastapi import APIRouter, Depends, File, UploadFile, Response
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session

from ..auth import require_admin
from ..database import get_db
from ..schemas.image import ImageCreate, ImageResponse, ImageUpdate
from ..services.image_service import (
    create_image,
    get_image,
    list_images,
    remove_image,
    update_image,
    get_image_post_count,
    create_uploaded_image,
)

router = APIRouter(prefix="/images", tags=["images"])

MAX_IMAGE_SIZE = 4 * 1024 * 1024
ALLOWED_IMAGE_TYPES = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/gif": ".gif",
}
def has_image_signature(content: bytes, content_type: str) -> bool:
    if content_type == "image/jpeg":
        return content.startswith(b"\xff\xd8\xff")
    if content_type == "image/png":
        return content.startswith(b"\x89PNG\r\n\x1a\n")
    if content_type == "image/webp":
        return content.startswith(b"RIFF") and content[8:12] == b"WEBP"
    if content_type == "image/gif":
        return content.startswith((b"GIF87a", b"GIF89a"))
    return False

def object_image_serialize(image):
    return ImageResponse.model_validate(image).model_dump(mode="json")

@router.get("", dependencies=[Depends(require_admin)])
def get_images(session: Session = Depends(get_db)):
    return JSONResponse(
        [object_image_serialize(image) for image in list_images(session=session)],
        status_code=200,
    )

@router.get("/{image_id}/content")
def get_image_content(image_id: UUID, session: Session = Depends(get_db)):
    image = get_image(image_id, session=session)
    if image is None or image.data is None:
        return JSONResponse({"error": "Image not found"}, status_code=404)
    return Response(
        content=image.data,
        media_type=image.content_type or "application/octet-stream",
        headers={"Cache-Control": "public, max-age=86400, immutable"},
    )


@router.get("/{image_id}", dependencies=[Depends(require_admin)])
def get_image_by_id(image_id: UUID, session: Session = Depends(get_db)):
    image = get_image(image_id, session=session)
    if image is None:
        return JSONResponse({"error": "Image not found"}, status_code=404)
    return JSONResponse(object_image_serialize(image), status_code=200)

@router.post("/upload", dependencies=[Depends(require_admin)])
async def upload_image(file: UploadFile = File(...), session: Session = Depends(get_db)):
    content_type = file.content_type
    if content_type not in ALLOWED_IMAGE_TYPES:
        return JSONResponse(
            {"error": "Only JPEG, PNG, WebP, and GIF images are allowed"},
            status_code=415,
        )

    content = await file.read(MAX_IMAGE_SIZE + 1)
    if len(content) > MAX_IMAGE_SIZE:
        return JSONResponse(
            {"error": "Image exceeds the 4 MB upload limit"},
            status_code=413,
        )
    if not content or not has_image_signature(content, content_type):
        return JSONResponse({"error": "Invalid image file"}, status_code=400)

    try:
        image = create_uploaded_image(content, content_type, session=session)
    except ValueError as error:
        return JSONResponse({"error": str(error)}, status_code=409)
    return JSONResponse(object_image_serialize(image), status_code=201)


@router.post("", dependencies=[Depends(require_admin)])
def post_image(image_data: ImageCreate, session: Session = Depends(get_db)):
    try:
        image = create_image(image_data, session=session)
    except ValueError as error:
        return JSONResponse({"error": str(error)}, status_code=409)
    return JSONResponse(object_image_serialize(image), status_code=201)

@router.put("/{image_id}", dependencies=[Depends(require_admin)])
def put_image(
    image_id: UUID,
    image_data: ImageUpdate,
    session: Session = Depends(get_db),
):
    image = get_image(image_id, session=session)
    if image is None:
        return JSONResponse({"error": "Image not found"}, status_code=404)
    try:
        image = update_image(image, image_data, session=session)
    except ValueError as error:
        return JSONResponse({"error": str(error)}, status_code=409)
    return JSONResponse(object_image_serialize(image), status_code=200)

@router.delete("/{image_id}", dependencies=[Depends(require_admin)])
def delete_image(
    image_id: UUID,
    confirm: bool = False,
    session: Session = Depends(get_db),
):
    image = get_image(image_id, session=session)
    if image is None:
        return JSONResponse({"error": "Image not found"}, status_code=404)
    usage_count = get_image_post_count(image_id, session=session)
    if not confirm:
        return JSONResponse(
            {
                "error": "Confirmation required",
                "confirmation_required": True,
                "usage_count": usage_count,
            },
            status_code=409,
        )
    remove_image(image, session=session)
    return Response(status_code=204)
