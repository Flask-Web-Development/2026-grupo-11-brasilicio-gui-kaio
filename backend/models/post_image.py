from __future__ import annotations

from typing import TYPE_CHECKING

from sqlalchemy import Float, String, ForeignKey, Integer, Enum, Index, text, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship

import enum

from uuid import UUID, uuid4

from ..database import Base

if TYPE_CHECKING:
    from .image import Image
    from .post import Post

class UsageType(enum.StrEnum):
    THUMBNAIL = "THUMBNAIL"
    CONTENT = "CONTENT"

class PostImage(Base):
    __tablename__ = "Mapping_Post_Image"
    __table_args__ = (
        Index("mapping_post_image_one_thumbnail", "post_id", unique=True, postgresql_where=text("usage_type = 'THUMBNAIL'"), sqlite_where=text("usage_type = 'THUMBNAIL'")),
    )

    post_image_id: Mapped[UUID] = mapped_column(Uuid(as_uuid=True), primary_key=True, default=uuid4, nullable=False)
    post_id: Mapped[UUID] = mapped_column(Uuid(as_uuid=True), ForeignKey("Post.post_id", ondelete="CASCADE"), nullable=False)
    image_id: Mapped[UUID] = mapped_column(Uuid(as_uuid=True), ForeignKey("Image.image_id", ondelete="CASCADE"), nullable=False)
    usage_type: Mapped[UsageType] = mapped_column(Enum(UsageType, values_callable=lambda obj: [item.value for item in obj], native_enum=False, create_constraint=True), default=UsageType.CONTENT, server_default=text("'CONTENT'"), nullable=False, comment='Enum: "THUMBNAIL" or "CONTENT"')
    position: Mapped[int | None] = mapped_column(Integer, nullable=True)
    width: Mapped[int | None] = mapped_column(Integer, nullable=True)
    height: Mapped[int | None] = mapped_column(Integer, nullable=True)
    alt: Mapped[str | None] = mapped_column(String, nullable=True)
    # Enquadramento da capa (só no vínculo THUMBNAIL): ponto de foco em % da
    # imagem (0-100) e zoom (1-3). Fica no vínculo, não na Image, para a mesma
    # imagem poder aparecer inteira no corpo do post ou em outros posts.
    focus_x: Mapped[float | None] = mapped_column(Float, nullable=True)
    focus_y: Mapped[float | None] = mapped_column(Float, nullable=True)
    zoom: Mapped[float | None] = mapped_column(Float, nullable=True)
    # formato da capa: largura / altura (0.5 a 2). null = 16:9 (padrão)
    aspect: Mapped[float | None] = mapped_column(Float, nullable=True)

    post: Mapped[Post] = relationship(back_populates="post_images")
    image: Mapped[Image] = relationship(back_populates="post_images")

post_image = PostImage.__table__
