from uuid import UUID
from datetime import timedelta

from sqlalchemy import select, func, or_
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, joinedload, selectinload

from ..database import utc_now
from ..models.image import Image
from ..models.post import Post, Status
from ..models.post_image import PostImage, UsageType
from ..models.tag import Tag
from ..schemas.post_image import PostImageCreate
from ..schemas.post import PostCreate, PostUpdate

# Carrega tags, imagens e autores junto com os posts (evita uma consulta extra por post).
PUBLIC_POST_LOAD_OPTIONS = (
    selectinload(Post.tags),
    selectinload(Post.post_images).joinedload(PostImage.image),
    joinedload(Post.publisher),
    joinedload(Post.updater),
)

def get_post(post_id: UUID, session: Session) -> Post | None:
    return session.get(Post, post_id)

# Posts ficam em /<slug> no frontend, então o slug não pode ser o nome de uma
# rota do site. Mesma lista do frontend (frontend/lib/slug.ts, RESERVED_SLUGS).
RESERVED_SLUGS = frozenset({"admin", "api", "auth", "blog", "ouvidoria", "privacidade"})

def check_slug_available(slug: str, session: Session, exclude_id: UUID | None = None) -> None:
    if slug in RESERVED_SLUGS:
        raise ValueError("Slug is reserved for a site page")
    if slug_in_use(slug, session, exclude_id):
        raise ValueError("Slug already in use")

def slug_in_use(slug: str, session: Session, exclude_id: UUID | None = None) -> bool:
    statement = select(Post.post_id).where(Post.slug == slug)
    if exclude_id is not None:
        statement = statement.where(Post.post_id != exclude_id)
    return session.scalar(statement) is not None

def get_tags(tag_ids: list[UUID], session: Session) -> list[Tag]:
    tags = list(session.scalars(select(Tag).where(Tag.tag_id.in_(tag_ids))).all())
    if len(tags) != len(set(tag_ids)):
        raise ValueError("One or more tags were not found")
    return tags

def get_post_images(image_data: list[PostImageCreate], session: Session) -> list[PostImage]:
    image_ids = {image.image_id for image in image_data}
    existing_ids = set(
        session.scalars(select(Image.image_id).where(Image.image_id.in_(image_ids)))
    )
    if image_ids != existing_ids:
        raise ValueError("One or more images were not found")
    return [PostImage(**image.model_dump()) for image in image_data]

def get_or_create_image(path: str, session: Session) -> Image:
    # no_autoflush: a busca não deve gravar o post no meio da montagem
    with session.no_autoflush:
        image = session.scalar(select(Image).where(Image.path == path))
    if image is None:
        image = Image(path=path)
        session.add(image)
    return image

def set_thumbnail(post: Post, url: str | None, session: Session) -> None:
    """Define (ou remove, se url for None) a capa do post.

    Reaproveita o vínculo THUMBNAIL existente em vez de apagar e criar outro,
    para não esbarrar no índice único "um thumbnail por post" durante o flush.
    """
    current = next(
        (pi for pi in post.post_images if pi.usage_type == UsageType.THUMBNAIL),
        None,
    )
    if url is None:
        if current is not None:
            post.post_images.remove(current)
        return
    image = get_or_create_image(url, session)
    if current is None:
        post.post_images.append(PostImage(usage_type=UsageType.THUMBNAIL, image=image))
    else:
        current.image = image

def set_thumbnail_alt(post: Post, alt: str | None) -> None:
    """Grava o texto alternativo no vínculo THUMBNAIL (se o post tiver capa)."""
    alt = " ".join(alt.split()) if alt else ""
    for post_image in post.post_images:
        if post_image.usage_type == UsageType.THUMBNAIL:
            post_image.alt = alt or None

CROP_FIELDS = {
    "thumbnail_focus_x": "focus_x",
    "thumbnail_focus_y": "focus_y",
    "thumbnail_zoom": "zoom",
    "thumbnail_aspect": "aspect",
}

def set_thumbnail_crop(post: Post, values: dict) -> None:
    """Grava o enquadramento (foco e zoom) e o formato enviados no vínculo THUMBNAIL.

    Só mexe nos campos presentes em `values`; None volta ao padrão.
    """
    thumbnail = post.thumbnail_link
    if thumbnail is None:
        return
    for field, column in CROP_FIELDS.items():
        if field in values:
            setattr(thumbnail, column, values[field])

def create_post(data: PostCreate, published_by: str | None, session: Session) -> Post:
    if data.status == Status.PUBLICADO and published_by is None:
        raise ValueError("Publishing requires a persisted SUAP user")
    check_slug_available(data.slug, session)
    tags = get_tags(data.tags, session)
    post_images = get_post_images(data.images, session)
    post = Post(**data.model_dump(exclude={"tags", "images", "thumbnail_url", "thumbnail_alt", *CROP_FIELDS}))
    now = utc_now()
    post.created_at = now
    if post.status == Status.PUBLICADO:
        post.published_at = now
        post.published_by = published_by
    post.tags = tags
    post.post_images = post_images
    session.add(post)
    if data.thumbnail_url is not None:
        set_thumbnail(post, data.thumbnail_url, session)
        set_thumbnail_alt(post, data.thumbnail_alt)
        set_thumbnail_crop(post, data.model_dump(include=set(CROP_FIELDS)))

    try:
        session.commit()
    except IntegrityError as error:
        session.rollback()
        raise ValueError("Post violates a database constraint") from error
    return post

def list_posts(session: Session) -> list[Post]:
    statement = (
        select(Post)
        .where(Post.deleted_at.is_(None))
        .order_by(
            Post.is_fixed.desc(),
            func.coalesce(Post.published_at, Post.created_at).desc(),
            Post.post_id,
        )
    )
    return list(session.scalars(statement).all())

def list_deleted_posts(session: Session) -> list[Post]:
    purge_expired_posts(session)
    statement = (
        select(Post)
        .where(Post.deleted_at.is_not(None))
        .order_by(Post.deleted_at.desc())
    )
    return list(session.scalars(statement).all())

def get_public_posts(
    session: Session,
    page: int,
    per_page: int,
    query: str | None = None,
    tag_id: UUID | None = None,
) -> tuple[list[Post], int]:
    conditions = [
        Post.status == Status.PUBLICADO,
        Post.deleted_at.is_(None),
    ]
    if query:
        pattern = f"%{query}%"
        conditions.append(
            or_(
                Post.slug.ilike(pattern),
                Post.title.ilike(pattern),
                Post.subtitle.ilike(pattern),
                Post.content.ilike(pattern),
            )
        )
    if tag_id is not None:
        conditions.append(Post.tags.any(Tag.tag_id == tag_id))

    total = session.scalar(
        select(func.count()).select_from(Post).where(*conditions)
    ) or 0
    statement = (
        select(Post)
        .options(*PUBLIC_POST_LOAD_OPTIONS)
        .where(*conditions)
        .order_by(
            Post.is_fixed.desc(),
            Post.published_at.desc().nulls_last(),
            Post.post_id,
        )
        .offset((page - 1) * per_page)
        .limit(per_page)
    )
    return list(session.scalars(statement).all()), total

def get_public_post_by_slug(slug: str, session: Session) -> Post | None:
    statement = select(Post).options(*PUBLIC_POST_LOAD_OPTIONS).where(
        Post.slug == slug,
        Post.status == Status.PUBLICADO,
        Post.deleted_at.is_(None),
    )
    return session.scalar(statement)

def get_post_dashboard(session: Session) -> dict[str, object]:
    active = Post.deleted_at.is_(None)
    total = session.scalar(
        select(func.count()).select_from(Post).where(active)
    ) or 0
    published = session.scalar(
        select(func.count()).select_from(Post).where(
            active, Post.status == Status.PUBLICADO
        )
    ) or 0
    drafts = session.scalar(
        select(func.count()).select_from(Post).where(
            active, Post.status == Status.RASCUNHO
        )
    ) or 0
    recent_posts = list(
        session.scalars(
            select(Post)
            .where(active, Post.status == Status.PUBLICADO)
            .order_by(Post.published_at.desc().nulls_last(), Post.post_id)
            .limit(5)
        ).all()
    )
    return {
        "total": total,
        "published": published,
        "drafts": drafts,
        "recent_posts": recent_posts,
    }

def purge_expired_posts(session: Session) -> int:
    cutoff = utc_now() - timedelta(days=60)
    expired_posts = list(
        session.scalars(
            select(Post).where(Post.deleted_at <= cutoff)
        ).all()
    )
    if not expired_posts:
        return 0
    for post in expired_posts:
        session.delete(post)
    session.commit()
    return len(expired_posts)

def soft_delete_post(post: Post, deleted_by: str | None, session: Session) -> None:
    if post.deleted_at is not None:
        # TODO: if post is already in the trash, we could delete it permanently instead of raising an error
        raise ValueError("Post is already in the trash")
    post.deleted_at = utc_now()
    post.deleted_by = deleted_by
    post.is_fixed = False
    try:
        session.commit()
    except IntegrityError as error:
        session.rollback()
        raise ValueError("Post violates a database constraint") from error

def restore_post(post: Post, session: Session) -> Post:
    if post.deleted_at is None:
        raise ValueError("Post is not in the trash")
    post.deleted_at = None
    post.deleted_by = None
    post.status = Status.RASCUNHO
    post.is_fixed = False
    try:
        session.commit()
    except IntegrityError as error:
        session.rollback()
        raise ValueError("Post violates a database constraint") from error
    return post

def content_snapshot(post: Post) -> tuple:
    return (
        post.slug,
        post.title,
        post.subtitle,
        post.content,
        tuple(sorted(str(tag.tag_id) for tag in post.tags)),
        tuple(
            sorted(
                (
                    str(link.usage_type),
                    link.image.path if link.image else "",
                    link.position or 0,
                    link.width or 0,
                    link.height or 0,
                    link.alt or "",
                    link.focus_x if link.focus_x is not None else -1,
                    link.focus_y if link.focus_y is not None else -1,
                    link.zoom if link.zoom is not None else -1,
                    link.aspect if link.aspect is not None else -1,
                )
                for link in post.post_images
            )
        ),
    )

def update_post(
    post: Post, data: PostUpdate, updated_by: str | None, session: Session
) -> Post:
    if post.deleted_at is not None:
        raise ValueError("Restore the post before editing it")
    values = data.model_dump(exclude_unset=True)
    before = content_snapshot(post)

    for field in ("slug", "title", "content", "is_fixed", "status", "tags", "images"):
        if field in values and values[field] is None:
            raise ValueError(f"{field} cannot be null")

    if "slug" in values and values["slug"] != post.slug:
        check_slug_available(values["slug"], session, post.post_id)

    next_status = values.get("status", post.status)
    next_is_fixed = values.get("is_fixed", post.is_fixed)
    if next_is_fixed and next_status != Status.PUBLICADO:
        raise ValueError("Only published posts can be fixed")

    for field in ("slug", "title", "content", "is_fixed"):
        if field in values:
            setattr(post, field, values[field])

    if "status" in values:
        status_changed = values["status"] != post.status
        if status_changed:
            post.status = values["status"]

        if post.status == Status.PUBLICADO and post.published_at is None:
            if updated_by is None:
                raise ValueError("Publishing requires a persisted SUAP user")
            post.published_at = utc_now()
            post.published_by = updated_by

    if "subtitle" in values:
        post.subtitle = values["subtitle"]
    if "tags" in values:
        post.tags = get_tags(values["tags"], session)
    if "images" in values:
        post.post_images = get_post_images(data.images or [], session)
        # grava a troca antes de mexer na capa (o índice único de THUMBNAIL
        # quebraria se o insert do novo vínculo rodasse antes do delete do antigo)
        try:
            session.flush()
        except IntegrityError as error:
            session.rollback()
            raise ValueError("Post violates a database constraint") from error
    if "thumbnail_url" in values:
        set_thumbnail(post, values["thumbnail_url"], session)
    if "thumbnail_alt" in values:
        set_thumbnail_alt(post, values["thumbnail_alt"])
    set_thumbnail_crop(post, values)
    if content_snapshot(post) != before:
        post.updated_at = utc_now()
        post.updated_by = updated_by

    try:
        session.commit()
    except IntegrityError as error:
        session.rollback()
        raise ValueError("Post violates a database constraint") from error
    return post
