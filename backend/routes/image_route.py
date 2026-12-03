from uuid import UUID

from fastapi import APIRouter, Depends, Request, Response
from fastapi.responses import JSONResponse
from pydantic import ValidationError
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
async def post_image(request: Request, session: Session = Depends(get_db)):
    try:
        image_data = ImageCreate.model_validate(await request.json())
    except ValidationError as error:
        return JSONResponse(
            {"errors": error.errors(include_context=False)}, status_code=400
        )
    except (ValueError, UnicodeDecodeError):
        return JSONResponse({"errors": []}, status_code=400)

    try:
        image = create_image(image_data, session=session)
    except ValueError as error:
        return JSONResponse({"error": str(error)}, status_code=409)
    return JSONResponse(object_image_serialize(image), status_code=201)

@router.put("/{image_id}", dependencies=[Depends(require_admin)])
async def put_image(
    image_id: UUID,
    request: Request,
    session: Session = Depends(get_db),
):
    try:
        image_data = ImageUpdate.model_validate(await request.json())
    except ValidationError as error:
        return JSONResponse(
            {"errors": error.errors(include_context=False)}, status_code=400
        )
    except (ValueError, UnicodeDecodeError):
        return JSONResponse({"errors": []}, status_code=400)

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
    request: Request,
    session: Session = Depends(get_db),
):
    image = get_image(image_id, session=session)
    if image is None:
        return JSONResponse({"error": "Image not found"}, status_code=404)
    usage_count = get_image_post_count(image_id, session=session)
    if request.query_params.get("confirm", "").lower() != "true":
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
