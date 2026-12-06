from sqlalchemy import LargeBinary, String, Text, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship

from uuid import UUID, uuid4

from ..database import Base
from .post_image import PostImage

class Image(Base):
    __tablename__ = "Image"

    image_id: Mapped[UUID] = mapped_column(Uuid(as_uuid=True), primary_key=True, default=uuid4, nullable=False)
    path: Mapped[str] = mapped_column(Text, unique=True, nullable=False)
    data: Mapped[bytes | None] = mapped_column(LargeBinary, nullable=True, deferred=True)
    content_type: Mapped[str | None] = mapped_column(String(100), nullable=True)

    # FK com post
    post_images: Mapped[list["PostImage"]] = relationship(back_populates="image")
