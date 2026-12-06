from sqlalchemy import func, select, or_
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from uuid import UUID, uuid4

from ..models.post import Post
from ..models.image import Image
from ..models.post_image import PostImage
from ..schemas.image import ImageCreate, ImageUpdate

def list_images(session: Session) -> list[Image]:
    return list(session.scalars(select(Image)).all())

def get_image(image_id: UUID, session: Session) -> Image | None:
    return session.get(Image, image_id)

def create_uploaded_image(content: bytes, content_type: str, session: Session) -> Image:
    image_id = uuid4()
    image = Image(
        image_id=image_id,
        path=f"/api/backend/images/{image_id}/content",
        data=content,
        content_type=content_type,
    )
    session.add(image)
    session.commit()
    return image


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
    for post_image in list(image.post_images):
        session.delete(post_image)

    session.delete(image)
    session.commit()

def update_image(image: Image, data: ImageUpdate, session: Session) -> Image:
    values = data.model_dump(exclude_unset=True)
    if "path" in values and values["path"] is None:
        raise ValueError("path cannot be null")
    if "path" in values:
        image.path = values["path"]
        image.data = None
        image.content_type = None
    try:
        session.commit()
    except IntegrityError as error:
        session.rollback()
        raise ValueError("An image with this path already exists") from error
    return image

def get_image_post_count(image_id: UUID, session: Session) -> int:
    return session.scalar(
        select(func.count(func.distinct(Post.post_id))).where(
            or_(
                Post.post_id.in_(
                    select(PostImage.post_id).where(PostImage.image_id == image_id)
                ),
                Post.content.contains(str(image_id)),
            )
        )
    ) or 0
