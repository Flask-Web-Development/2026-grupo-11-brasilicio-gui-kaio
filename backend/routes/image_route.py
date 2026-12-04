from uuid import UUID

from fastapi import APIRouter, Depends, Response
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
)

router = APIRouter(prefix="/images", tags=["images"])

def object_image_serialize(image):
    return ImageResponse.model_validate(image).model_dump(mode="json")

@router.get("", dependencies=[Depends(require_admin)])
def get_images(session: Session = Depends(get_db)):
    return JSONResponse(
        [object_image_serialize(image) for image in list_images(session=session)],
        status_code=200,
    )

@router.get("/{image_id}", dependencies=[Depends(require_admin)])
def get_image_by_id(image_id: UUID, session: Session = Depends(get_db)):
    image = get_image(image_id, session=session)
    if image is None:
        return JSONResponse({"error": "Image not found"}, status_code=404)
    return JSONResponse(object_image_serialize(image), status_code=200)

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
