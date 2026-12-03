from uuid import UUID

from fastapi import APIRouter, Depends, Request, Response
from fastapi.responses import JSONResponse
from pydantic import ValidationError
from sqlalchemy.orm import Session

from ..auth import require_admin
from ..database import get_db
from ..schemas.tag import TagCreate, TagResponse, TagUpdate
from ..services.tag_service import (
    create_tag,
    get_tag,
    list_tags,
    remove_tag,
    update_tag,
)

router = APIRouter(prefix="/tags", tags=["tags"])


def object_tag_serialize(tag):
    return TagResponse.model_validate(tag).model_dump(mode="json")


@router.get("")
def get_tags(session: Session = Depends(get_db)):
    return JSONResponse(
        [object_tag_serialize(tag) for tag in list_tags(session=session)],
        status_code=200,
    )


@router.get("/{tag_id}")
def get_tag_by_id(tag_id: UUID, session: Session = Depends(get_db)):
    tag = get_tag(tag_id, session=session)
    if tag is None:
        return JSONResponse({"error": "Tag not found"}, status_code=404)
    return JSONResponse(object_tag_serialize(tag), status_code=200)


@router.post("", dependencies=[Depends(require_admin)])
async def post_tag(request: Request, session: Session = Depends(get_db)):
    try:
        tag_data = TagCreate.model_validate(await request.json())
    except ValidationError as error:
        return JSONResponse(
            {"errors": error.errors(include_context=False)},
            status_code=400,
        )
    except (ValueError, UnicodeDecodeError):
        return JSONResponse({"errors": []}, status_code=400)

    try:
        tag = create_tag(tag_data, session=session)
    except ValueError as error:
        return JSONResponse({"error": str(error)}, status_code=409)
    return JSONResponse(object_tag_serialize(tag), status_code=201)


@router.delete("/{tag_id}", dependencies=[Depends(require_admin)])
def delete_tag(tag_id: UUID, session: Session = Depends(get_db)):
    tag = get_tag(tag_id, session=session)
    if tag is None:
        return JSONResponse({"error": "Tag not found"}, status_code=404)
    remove_tag(tag, session=session)
    return Response(status_code=204)


@router.put("/{tag_id}", dependencies=[Depends(require_admin)])
async def put_tag(
    tag_id: UUID,
    request: Request,
    session: Session = Depends(get_db),
):
    try:
        tag_data = TagUpdate.model_validate(await request.json())
    except ValidationError as error:
        return JSONResponse(
            {"errors": error.errors(include_context=False)},
            status_code=400,
        )
    except (ValueError, UnicodeDecodeError):
        return JSONResponse({"errors": []}, status_code=400)

    tag = get_tag(tag_id, session=session)
    if tag is None:
        return JSONResponse({"error": "Tag not found"}, status_code=404)

    try:
        tag = update_tag(tag, tag_data, session=session)
    except ValueError as error:
        return JSONResponse({"error": str(error)}, status_code=409)
    return JSONResponse(object_tag_serialize(tag), status_code=200)