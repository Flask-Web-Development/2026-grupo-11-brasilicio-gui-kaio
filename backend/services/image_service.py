from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from uuid import UUID

from ..models.image import Image
from ..models.post_image import PostImage
from ..schemas.image import ImageCreate, ImageUpdate

def list_images(session: Session) -> list[Image]:
    return list(session.scalars(select(Image)).all())

def get_image(image_id: UUID, session: Session) -> Image | None:
    return session.get(Image, image_id)

def create_image(data: ImageCreate, session: Session) -> Image:
    image = Image(**data.model_dump())
    session.add(image)
    try:
        session.commit()
    except IntegrityError as error:
        session.rollback()
        raise ValueError("An image with this path already exists") from error
    return image

def remove_image(image: Image, session: Session) -> None:
    for post_image in image.post_images:
        post_image.image = None
    session.delete(image)
    session.commit()

def update_image(image: Image, data: ImageUpdate, session: Session) -> Image:
    values = data.model_dump(exclude_unset=True)
    if "path" in values and values["path"] is None:
        raise ValueError("path cannot be null")
    if "path" in values:
        image.path = values["path"]
    try:
        session.commit()
    except IntegrityError as error:
        session.rollback()
        raise ValueError("An image with this path already exists") from error
    return image

def get_image_post_count(image_id: UUID, session: Session) -> int:
    return session.scalar(
        select(func.count(func.distinct(PostImage.post_id))).where(
            PostImage.image_id == image_id
        )
    ) or 0
