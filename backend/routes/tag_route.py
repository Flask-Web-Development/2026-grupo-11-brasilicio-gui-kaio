from uuid import UUID

from fastapi import APIRouter, Depends, Response, Query
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session

from ..auth import require_admin
from ..database import get_db
from ..schemas.tag import TagCreate, TagResponse, TagUpdate
from ..services.tag_service import (
    create_tag,
    get_tag,
    list_tags,
    list_tags_by_use,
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

@router.get("/by-use")
def get_tags_by_use(
    limit: int | None = Query(default=None, ge=0),
    session: Session = Depends(get_db),
):
    return JSONResponse(
        [
            object_tag_serialize(tag)
            for tag in list_tags_by_use(session=session, limit=limit)
        ],
        status_code=200,
    )

@router.get("/{tag_id}")
def get_tag_by_id(tag_id: UUID, session: Session = Depends(get_db)):
    tag = get_tag(tag_id, session=session)
    if tag is None:
        return JSONResponse({"error": "Tag not found"}, status_code=404)
    return JSONResponse(object_tag_serialize(tag), status_code=200)

@router.post("", dependencies=[Depends(require_admin)])
def post_tag(tag_data: TagCreate, session: Session = Depends(get_db)):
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
def put_tag(
    tag_id: UUID,
    tag_data: TagUpdate,
    session: Session = Depends(get_db),
):
    tag = get_tag(tag_id, session=session)
    if tag is None:
        return JSONResponse({"error": "Tag not found"}, status_code=404)

    try:
        tag = update_tag(tag, tag_data, session=session)
    except ValueError as error:
        return JSONResponse({"error": str(error)}, status_code=409)
    return JSONResponse(object_tag_serialize(tag), status_code=200)