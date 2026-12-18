from pydantic import (
    AwareDatetime,
    BaseModel,
    BeforeValidator,
    ConfigDict,
    Field,
)

from typing import Annotated
from uuid import UUID

from ..models.post import Status
from .post_image import PostImageCreate, PostImageResponse
from .tag import TagResponse

def clean_thumbnail_url(value: object) -> str | None:
    """Aceita só URL http(s); string vazia vira None (remove a capa)."""
    if value is None:
        return None
    if not isinstance(value, str):
        raise ValueError("thumbnail_url must be a string")
    value = value.strip()
    if not value:
        return None
    if len(value) > 2048:
        raise ValueError("thumbnail_url is too long")
    if not value.lower().startswith(("http://", "https://", "/api/backend/images/")):
        raise ValueError("thumbnail_url must be an http(s) URL or an uploaded image path")
    return value

ThumbnailUrl = Annotated[str | None, BeforeValidator(clean_thumbnail_url)]

# Enquadramento da capa: ponto de foco (% da imagem) e zoom. null = padrão
# (centro, sem zoom). Não altera a imagem: o frontend só recorta ao exibir.
FocusPercent = Annotated[float | None, Field(ge=0, le=100)]
CoverZoom = Annotated[float | None, Field(ge=1, le=3)]
# Formato da capa: largura / altura (16:9 = 1.78, 1:1 = 1, 4:5 = 0.8). null = 16:9.
CoverAspect = Annotated[float | None, Field(ge=0.5, le=2)]

class PostBase(BaseModel):
    slug: str = Field(min_length=1)
    title: str = Field(min_length=1)
    subtitle: str | None = None
    content: str = Field(min_length=1)
    is_fixed: bool = False

class PostCreate(PostBase):
    model_config = ConfigDict(extra="forbid")

    status: Status = Status.RASCUNHO
    tags: list[UUID] = Field(default_factory=list)
    images: list[PostImageCreate] = Field(default_factory=list)
    # Atalho para a capa: cria/reaproveita a Image pelo path e liga como THUMBNAIL.
    thumbnail_url: ThumbnailUrl = None
    # texto alternativo da capa (fica no vínculo Post-Image, coluna alt)
    thumbnail_alt: str | None = Field(default=None, max_length=500)
    thumbnail_focus_x: FocusPercent = None
    thumbnail_focus_y: FocusPercent = None
    thumbnail_zoom: CoverZoom = None
    thumbnail_aspect: CoverAspect = None

class PostUpdate(BaseModel):
    slug: str | None = Field(default=None, min_length=1)
    title: str | None = Field(default=None, min_length=1)
    subtitle: str | None = None
    content: str | None = Field(default=None, min_length=1)
    is_fixed: bool | None = None
    status: Status | None = None
    tags: list[UUID] | None = None
    images: list[PostImageCreate] | None = None
    # Enviar null ou "" remove a capa; omitir o campo mantém a atual.
    thumbnail_url: ThumbnailUrl = None
    # null ou "" apaga o texto alternativo; omitir mantém o atual
    thumbnail_alt: str | None = Field(default=None, max_length=500)
    # null volta ao padrão; omitir mantém o atual
    thumbnail_focus_x: FocusPercent = None
    thumbnail_focus_y: FocusPercent = None
    thumbnail_zoom: CoverZoom = None
    thumbnail_aspect: CoverAspect = None

class PostResponse(PostBase):
    model_config = ConfigDict(from_attributes=True)

    post_id: UUID
    status: Status
    tags: list[TagResponse] = Field(default_factory=list)
    post_images: list[PostImageResponse] = Field(default_factory=list)
    thumbnail_url: str | None = None
    thumbnail_alt: str | None = None
    thumbnail_focus_x: float | None = None
    thumbnail_focus_y: float | None = None
    thumbnail_zoom: float | None = None
    thumbnail_aspect: float | None = None

    created_at: AwareDatetime | None = None

    published_at: AwareDatetime | None = None
    published_by: str | None = None
    published_by_name: str | None = None

    updated_at: AwareDatetime | None = None
    updated_by: str | None = None
    updated_by_name: str | None = None

    deleted_at: AwareDatetime | None = None
    deleted_by: str | None = None
    deleted_by_name: str | None = None

class PostPublicResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    post_id: UUID
    slug: str
    title: str
    subtitle: str | None = None
    content: str
    is_fixed: bool
    status: Status
    tags: list[TagResponse] = Field(default_factory=list)
    post_images: list[PostImageResponse] = Field(default_factory=list)
    thumbnail_url: str | None = None
    thumbnail_alt: str | None = None
    thumbnail_focus_x: float | None = None
    thumbnail_focus_y: float | None = None
    thumbnail_zoom: float | None = None
    thumbnail_aspect: float | None = None
    published_at: AwareDatetime | None = None
    published_by_name: str | None = None
    updated_at: AwareDatetime | None = None
    updated_by_name: str | None = None

class PostSummaryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    post_id: UUID
    slug: str
    title: str
    subtitle: str | None = None
    excerpt: str
    is_fixed: bool
    status: Status
    tags: list[TagResponse] = Field(default_factory=list)
    post_images: list[PostImageResponse] = Field(default_factory=list)
    thumbnail_url: str | None = None
    thumbnail_alt: str | None = None
    thumbnail_focus_x: float | None = None
    thumbnail_focus_y: float | None = None
    thumbnail_zoom: float | None = None
    thumbnail_aspect: float | None = None
    published_at: AwareDatetime | None = None
    published_by_name: str | None = None
    updated_at: AwareDatetime | None = None
    updated_by_name: str | None = None

class PostPageResponse(BaseModel):
    items: list[PostSummaryResponse]
    page: int
    per_page: int
    total: int
    has_next: bool

class PostDashboardResponse(BaseModel):
    total: int
    published: int
    drafts: int
    recent_posts: list[PostResponse]
