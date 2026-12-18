from __future__ import annotations

import html
import re
from typing import TYPE_CHECKING

from sqlalchemy import ForeignKey, Enum, Boolean, CheckConstraint, String, Text, Uuid, text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from datetime import datetime
import enum

from uuid import UUID, uuid4

from ..database import Base, UTCDateTime, utc_now
from .post_image import post_image
from .image import Image
from .post_image import PostImage, UsageType
from .tag import Tag
from .post_tag import PostTag 

if TYPE_CHECKING:
    from .user import User

class Status(enum.StrEnum):
    RASCUNHO = "RASCUNHO"
    PUBLICADO = "PUBLICADO"

class Post(Base):
    __tablename__ = "Post"
    __table_args__ = (
        CheckConstraint("is_fixed = false OR (status = 'PUBLICADO' AND deleted_at IS NULL)", "post_fixed_check").ddl_if("postgresql"),
    )

    post_id: Mapped[UUID] = mapped_column(Uuid(as_uuid=True), primary_key=True, default=uuid4, nullable=False)
    slug: Mapped[str] = mapped_column(Text, unique=True, nullable=False)
    title: Mapped[str] = mapped_column(String, nullable=False)
    subtitle: Mapped[str | None] = mapped_column(String, nullable=True)
    content: Mapped[str] = mapped_column(Text, nullable=False)
    is_fixed: Mapped[bool] = mapped_column(Boolean, default=False, server_default=text("false"), nullable=False)
    status: Mapped[Status] = mapped_column(Enum(Status, values_callable=lambda obj: [item.value for item in obj], native_enum=False, create_constraint=True), default=Status.RASCUNHO, server_default=text("'RASCUNHO'"), nullable=False, comment='Enum: "RASCUNHO" or "PUBLICADO"')

    created_at: Mapped[datetime] = mapped_column(UTCDateTime(), default=utc_now, server_default=func.current_timestamp(), nullable=False)

    published_at: Mapped[datetime | None] = mapped_column(UTCDateTime(), nullable=True)
    published_by: Mapped[str | None] = mapped_column(ForeignKey("User.user_id"), nullable=True)

    updated_at: Mapped[datetime | None] = mapped_column(UTCDateTime(), nullable=True)
    updated_by: Mapped[str | None] = mapped_column(ForeignKey("User.user_id"), nullable=True)

    deleted_at: Mapped[datetime | None] = mapped_column(UTCDateTime(), nullable=True)
    deleted_by: Mapped[str | None] = mapped_column(ForeignKey("User.user_id"), nullable=True)

    tags: Mapped[list["Tag"]] = relationship(secondary="Mapping_Post_Tag", back_populates="posts")

    post_images: Mapped[list["PostImage"]] = relationship(back_populates="post", cascade="all, delete-orphan")
    images: Mapped[list["Image"]] = relationship(secondary=post_image, viewonly=True)

    publisher: Mapped[User | None] = relationship(foreign_keys=[published_by], back_populates="published_posts")
    updater: Mapped[User | None] = relationship(foreign_keys=[updated_by], back_populates="updated_posts")
    deleter: Mapped[User | None] = relationship(foreign_keys=[deleted_by], back_populates="deleted_posts")

    @property
    def published_by_name(self) -> str | None:
        return self.publisher.name if self.publisher else None

    @property
    def updated_by_name(self) -> str | None:
        return self.updater.name if self.updater else None

    @property
    def deleted_by_name(self) -> str | None:
        return self.deleter.name if self.deleter else None

    @property
    def thumbnail_url(self) -> str | None:
        for post_image in self.post_images:
            if post_image.usage_type == UsageType.THUMBNAIL and post_image.image:
                return post_image.image.path
        return None

    @property
    def thumbnail_alt(self) -> str | None:
        thumbnail = self.thumbnail_link
        return thumbnail.alt if thumbnail else None

    @property
    def thumbnail_focus_x(self) -> float | None:
        thumbnail = self.thumbnail_link
        return thumbnail.focus_x if thumbnail else None

    @property
    def thumbnail_focus_y(self) -> float | None:
        thumbnail = self.thumbnail_link
        return thumbnail.focus_y if thumbnail else None

    @property
    def thumbnail_zoom(self) -> float | None:
        thumbnail = self.thumbnail_link
        return thumbnail.zoom if thumbnail else None

    @property
    def thumbnail_aspect(self) -> float | None:
        thumbnail = self.thumbnail_link
        return thumbnail.aspect if thumbnail else None

    @property
    def thumbnail_link(self) -> PostImage | None:
        """Vínculo THUMBNAIL (capa) do post, se houver."""
        for post_image in self.post_images:
            if post_image.usage_type == UsageType.THUMBNAIL and post_image.image:
                return post_image
        return None

    @property
    def excerpt(self) -> str:
        text = re.sub(r"<[^>]+>", " ", self.content or "")
        text = " ".join(html.unescape(text).split())
        return text if len(text) <= 160 else text[:160].rstrip() + "…"
