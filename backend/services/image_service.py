from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from uuid import UUID

from ..database import db
from ..models.image import Image
from ..models.post_image import PostImage
from ..schemas.image import ImageCreate, ImageUpdate

def list_images(session: Session | None = None) -> list[Image]:
    active_session = session if session is not None else db.session
    return list(active_session.scalars(select(Image)).all())

def get_image(image_id: UUID, session: Session | None = None) -> Image | None:
    active_session = session if session is not None else db.session
    return active_session.get(Image, image_id)

def create_image(data: ImageCreate, session: Session | None = None) -> Image:
    active_session = session if session is not None else db.session
    image = Image(**data.model_dump())
    active_session.add(image)
    try:
        active_session.commit()
    except IntegrityError as error:
        active_session.rollback()
        raise ValueError("An image with this path already exists") from error
    return image

def remove_image(image: Image, session: Session | None = None) -> None:
    active_session = session if session is not None else db.session
    for post_image in image.post_images:
        post_image.image = None
    active_session.delete(image)
    active_session.commit()

def update_image(
    image: Image, data: ImageUpdate, session: Session | None = None
) -> Image:
    active_session = session if session is not None else db.session
    values = data.model_dump(exclude_unset=True)
    if "path" in values and values["path"] is None:
        raise ValueError("path cannot be null")
    if "path" in values:
        image.path = values["path"]
    try:
        active_session.commit()
    except IntegrityError as error:
        active_session.rollback()
        raise ValueError("An image with this path already exists") from error
    return image

def get_image_post_count(image_id: UUID, session: Session | None = None) -> int:
    active_session = session if session is not None else db.session
    return active_session.scalar(
        select(func.count(func.distinct(PostImage.post_id))).where(
            PostImage.image_id == image_id
        )
    ) or 0
