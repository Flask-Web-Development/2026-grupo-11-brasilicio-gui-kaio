from sqlalchemy import select
from uuid import UUID
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..database import db
from ..models.tag import Tag
from ..schemas.tag import TagCreate, TagUpdate

def list_tags(session: Session | None = None) -> list[Tag]:
    active_session = session if session is not None else db.session
    return list(active_session.scalars(select(Tag).order_by(Tag.name)).all())

def get_tag(tag_id: UUID, session: Session | None = None) -> Tag | None:
    active_session = session if session is not None else db.session
    return active_session.get(Tag, tag_id)

def create_tag(data: TagCreate, session: Session | None = None) -> Tag:
    active_session = session if session is not None else db.session
    tag = Tag(**data.model_dump())

    active_session.add(tag)
    try:
        active_session.commit()
    except IntegrityError as error:
        active_session.rollback()
        raise ValueError("A tag with this name already exists") from error
    return tag

def remove_tag(tag: Tag, session: Session | None = None) -> None:
    active_session = session if session is not None else db.session
    active_session.delete(tag)
    active_session.commit()
    return None

def update_tag(
    tag: Tag, data: TagUpdate, session: Session | None = None
) -> Tag:
    active_session = session if session is not None else db.session
    values = data.model_dump(exclude_unset=True)

    if "name" in values and values["name"] is None:
        raise ValueError("name cannot be null")
    if "name" in values:
        tag.name = values["name"]

    try:
        active_session.commit()
    except IntegrityError as error:
        active_session.rollback()
        raise ValueError("A tag with this name already exists") from error

    return tag
