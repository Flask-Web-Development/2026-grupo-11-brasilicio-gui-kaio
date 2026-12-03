from fastapi import APIRouter, Depends, Request, Response
from fastapi.responses import JSONResponse
from pydantic import ValidationError
from sqlalchemy.orm import Session

from ..schemas.user import (
    SuapUserSync,
    UserResponse,
    UserUpdate,
    UserRoleUpdate
)
from ..services.user_service import (
    get_user,
    list_users,
    sync_suap_user,
    update_user,
    update_user_role
)

from ..auth import get_current_user, is_authorized, require_admin, require_suap_sync_secret
from ..database import get_db
from ..models.user import User

router = APIRouter(prefix="/users", tags=["users"])

def object_user_serialize(user):
    return UserResponse.model_validate(user).model_dump(mode="json")

def validation_error_response(error: ValidationError):
    return JSONResponse({"errors": error.errors(include_context=False)}, status_code=400)

@router.get("", dependencies=[Depends(require_admin)])
def get_users(session: Session = Depends(get_db)):
    return JSONResponse(
        [object_user_serialize(user) for user in list_users(session=session)],
        status_code=200,
    )

@router.get("/{user_id}")
def get_user_by_id(
    user_id: str,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_db),
):
    if not is_authorized(user_id, current_user):
        return Response(status_code=403)
    user = get_user(user_id, session=session)
    if user is None:
        return JSONResponse({"error": "User not found"}, status_code=404)
    return JSONResponse(object_user_serialize(user), status_code=200)

@router.post("/suap", dependencies=[Depends(require_suap_sync_secret)])
async def post_suap_user(request: Request, session: Session = Depends(get_db)):
    try:
        sync_body = await request.json()
        if isinstance(sync_body, dict) and "user_id" not in sync_body:
            sync_body["user_id"] = sync_body.pop("username", None)
        sync_data = SuapUserSync.model_validate(sync_body)
    except ValidationError as error:
        return validation_error_response(error)
    except (ValueError, UnicodeDecodeError):
        return JSONResponse({"errors": []}, status_code=400)

    try:
        user = sync_suap_user(sync_data, session=session)
    except ValueError as error:
        return JSONResponse({"error": str(error)}, status_code=409)
    return JSONResponse(object_user_serialize(user), status_code=200)

@router.put("/{user_id}")
async def put_user(
    user_id: str,
    request: Request,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_db),
):
    if not is_authorized(user_id, current_user):
        return Response(status_code=403)
    try:
        put_body = await request.json()
        put_data = UserUpdate.model_validate(put_body)
    except ValidationError as error:
        return validation_error_response(error)
    except (ValueError, UnicodeDecodeError):
        return JSONResponse({"errors": []}, status_code=400)

    user = get_user(user_id, session=session)
    if user is None:
        return JSONResponse({"error": "User not found"}, status_code=404)

    user = update_user(user, put_data, session=session)
    return JSONResponse(object_user_serialize(user), status_code=200)

@router.put("/{user_id}/role", dependencies=[Depends(require_admin)])
async def put_user_role(
    user_id: str,
    request: Request,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_db),
):
    try:
        role_data = UserRoleUpdate.model_validate(await request.json())
    except ValidationError as error:
        return validation_error_response(error)
    except (ValueError, UnicodeDecodeError):
        return JSONResponse({"errors": []}, status_code=400)

    user = get_user(user_id, session=session)
    if user is None:
        return JSONResponse({"error": "User not found"}, status_code=404)
    try:
        user = update_user_role(
            user, role_data, current_user.user_id, session=session
        )
    except ValueError as error:
        return JSONResponse({"error": str(error)}, status_code=403)
    return JSONResponse(object_user_serialize(user), status_code=200)
