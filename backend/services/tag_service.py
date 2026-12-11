from sqlalchemy import func, select
from uuid import UUID
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..models.tag import Tag
from ..models.post_tag import PostTag
from ..schemas.tag import TagCreate, TagUpdate

def list_tags(session: Session) -> list[Tag]:
    return list(session.scalars(select(Tag).order_by(Tag.name)).all())

# Ordena por uso nos posts, dos mais usados aos menos usados.
def list_tags_by_use(session: Session, limit: int | None = None) -> list[Tag]:
    '''Return tags by usage; a limit of zero or None means no limit.'''
    statement = (
        select(Tag)
        .outerjoin(PostTag, Tag.tag_id == PostTag.tag_id)
        .group_by(Tag.tag_id, Tag.name)
        .order_by(func.count(PostTag.tag_id).desc(), Tag.name.asc())
    )
    if limit:
        statement = statement.limit(limit)
    return list(session.scalars(statement).all())

def get_tag(tag_id: UUID, session: Session) -> Tag | None:
    return session.get(Tag, tag_id)

def create_tag(data: TagCreate, session: Session) -> Tag:
    tag = Tag(**data.model_dump())

    session.add(tag)
    try:
        session.commit()
    except IntegrityError as error:
        session.rollback()
        raise ValueError("A tag with this name already exists") from error
    return tag

def remove_tag(tag: Tag, session: Session) -> None:
    session.delete(tag)
    session.commit()
    return None

def update_tag(tag: Tag, data: TagUpdate, session: Session) -> Tag:
    values = data.model_dump(exclude_unset=True)

    if "name" in values and values["name"] is None:
        raise ValueError("name cannot be null")
    if "name" in values:
        tag.name = values["name"]

    try:
        session.commit()
    except IntegrityError as error:
        session.rollback()
        raise ValueError("A tag with this name already exists") from error

    return tag
