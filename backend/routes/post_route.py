from uuid import UUID

from fastapi import APIRouter, Depends, Query, Response
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session

from ..auth import AdminMasterPrincipal, get_current_user, require_admin
from ..database import get_db
from ..models.user import User
from ..models.post import Status
from ..schemas.post import (
    PostCreate,
    PostDashboardResponse,
    PostPageResponse,
    PostPublicResponse,
    PostResponse,
    PostSummaryResponse,
    PostUpdate,
)
from ..services.post_service import (
    create_post,
    get_post,
    get_post_dashboard,
    get_public_post_by_slug,
    get_public_posts,
    list_deleted_posts,
    list_posts,
    restore_post,
    soft_delete_post,
    update_post,
)

router = APIRouter(prefix="/posts", tags=["posts"])


def object_post_serialize(post):
    return PostResponse.model_validate(post).model_dump(mode="json")


def object_public_post_serialize(post):
    return PostPublicResponse.model_validate(post).model_dump(mode="json")


@router.get("", dependencies=[Depends(require_admin)])
def get_posts(session: Session = Depends(get_db)):
    return JSONResponse(
        [object_post_serialize(post) for post in list_posts(session)],
        status_code=200,
    )


@router.get("/public")
def get_public_post_list(
    page: int = Query(default=1, ge=1),
    per_page: int = Query(default=20, ge=1, le=100),
    tag_id: UUID | None = None,
    q: str | None = None,
    session: Session = Depends(get_db),
):
    query = q.strip() if q and q.strip() else None
    posts, total = get_public_posts(session, page, per_page, query, tag_id)
    response = PostPageResponse(
        items=[PostSummaryResponse.model_validate(post) for post in posts],
        page=page,
        per_page=per_page,
        total=total,
        has_next=page * per_page < total,
    )
    return JSONResponse(response.model_dump(mode="json"), status_code=200)


@router.get("/public/{slug}")
def get_public_post_by_slug_route(slug: str, session: Session = Depends(get_db)):
    post = get_public_post_by_slug(slug, session)
    if post is None:
        return JSONResponse({"error": "Post not found"}, status_code=404)
    return JSONResponse(object_public_post_serialize(post), status_code=200)


@router.get("/dashboard", dependencies=[Depends(require_admin)])
def get_post_dashboard_route(session: Session = Depends(get_db)):
    response = PostDashboardResponse.model_validate(get_post_dashboard(session))
    return JSONResponse(response.model_dump(mode="json"), status_code=200)


@router.get("/trash", dependencies=[Depends(require_admin)])
def get_deleted_posts(session: Session = Depends(get_db)):
    return JSONResponse(
        [object_post_serialize(post) for post in list_deleted_posts(session)],
        status_code=200,
    )


@router.get("/{post_id}", dependencies=[Depends(require_admin)])
def get_post_by_id(post_id: UUID, session: Session = Depends(get_db)):
    post = get_post(post_id, session)
    if post is None:
        return JSONResponse({"error": "Post not found"}, status_code=404)
    return JSONResponse(object_post_serialize(post), status_code=200)


@router.post("", dependencies=[Depends(require_admin)])
def post_post(
    post_data: PostCreate,
    current_user: User | AdminMasterPrincipal = Depends(get_current_user),
    session: Session = Depends(get_db),
):
    if current_user.user_id is None and post_data.status == Status.PUBLICADO:
        return JSONResponse(
            {"error": "Publishing requires a persisted SUAP user"}, status_code=403
        )
    try:
        post = create_post(post_data, current_user.user_id, session)
    except ValueError as error:
        return JSONResponse({"error": str(error)}, status_code=400)
    return JSONResponse(object_post_serialize(post), status_code=201)


@router.delete("/{post_id}", dependencies=[Depends(require_admin)])
def delete_post(
    post_id: UUID,
    current_user: User | AdminMasterPrincipal = Depends(get_current_user),
    session: Session = Depends(get_db),
):
    post = get_post(post_id, session)
    if post is None:
        return JSONResponse({"error": "Post not found"}, status_code=404)
    try:
        soft_delete_post(post, current_user.user_id, session)
    except ValueError as error:
        return JSONResponse({"error": str(error)}, status_code=409)
    return Response(status_code=204)


@router.post("/{post_id}/restore", dependencies=[Depends(require_admin)])
def restore_deleted_post(
    post_id: UUID,
    current_user: User | AdminMasterPrincipal = Depends(get_current_user),
    session: Session = Depends(get_db),
):
    post = get_post(post_id, session)
    if post is None:
        return JSONResponse({"error": "Post not found"}, status_code=404)
    try:
        post = restore_post(post, current_user.user_id, session)
    except ValueError as error:
        return JSONResponse({"error": str(error)}, status_code=409)
    return JSONResponse(object_post_serialize(post), status_code=200)


@router.put("/{post_id}", dependencies=[Depends(require_admin)])
def put_post(
    post_id: UUID,
    post_data: PostUpdate,
    current_user: User | AdminMasterPrincipal = Depends(get_current_user),
    session: Session = Depends(get_db),
):
    post = get_post(post_id, session)
    if post is None:
        return JSONResponse({"error": "Post not found"}, status_code=404)
    if (
        current_user.user_id is None
        and "status" in post_data.model_fields_set
        and post_data.status == Status.PUBLICADO
    ):
        return JSONResponse(
            {"error": "Publishing requires a persisted SUAP user"}, status_code=403
        )

    try:
        post = update_post(post, post_data, current_user.user_id, session)
    except ValueError as error:
        return JSONResponse({"error": str(error)}, status_code=400)
    return JSONResponse(object_post_serialize(post), status_code=200)
