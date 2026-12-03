from uuid import UUID

from fastapi import APIRouter, Depends, Request, Response
from fastapi.responses import JSONResponse
from pydantic import ValidationError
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


def validation_error_response(error: ValidationError):
    return JSONResponse(
        {"errors": error.errors(include_context=False)}, status_code=400
    )


@router.get("", dependencies=[Depends(require_admin)])
def get_posts(session: Session = Depends(get_db)):
    return JSONResponse(
        [object_post_serialize(post) for post in list_posts(session)],
        status_code=200,
    )


@router.get("/public")
def get_public_post_list(request: Request, session: Session = Depends(get_db)):
    try:
        page = int(request.query_params.get("page", "1"))
        per_page = int(request.query_params.get("per_page", "20"))
    except ValueError:
        return JSONResponse(
            {"error": "page and per_page must be integers"}, status_code=400
        )
    if page < 1 or per_page < 1 or per_page > 100:
        return JSONResponse(
            {
                "error": "page must be positive and per_page must be between 1 and 100"
            },
            status_code=400,
        )

    tag_id = None
    raw_tag_id = request.query_params.get("tag_id")
    if raw_tag_id:
        try:
            tag_id = UUID(raw_tag_id)
        except ValueError:
            return JSONResponse({"error": "tag_id must be a UUID"}, status_code=400)

    query = request.query_params.get("q", "").strip() or None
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
async def post_post(
    request: Request,
    current_user: User | AdminMasterPrincipal = Depends(get_current_user),
    session: Session = Depends(get_db),
):
    try:
        post_data = PostCreate.model_validate(await request.json())
    except ValidationError as error:
        return validation_error_response(error)
    except (ValueError, UnicodeDecodeError):
        return JSONResponse({"errors": []}, status_code=400)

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
async def put_post(
    post_id: UUID,
    request: Request,
    current_user: User | AdminMasterPrincipal = Depends(get_current_user),
    session: Session = Depends(get_db),
):
    try:
        post_data = PostUpdate.model_validate(await request.json())
    except ValidationError as error:
        return validation_error_response(error)
    except (ValueError, UnicodeDecodeError):
        return JSONResponse({"errors": []}, status_code=400)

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
