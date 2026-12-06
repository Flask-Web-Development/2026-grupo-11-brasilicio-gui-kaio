from fastapi import APIRouter, Depends, Response
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session

from ..schemas.user import (
    SuapUserSync,
    UserResponse,
    UserRoleUpdate
)
from ..services.user_service import (
    get_user,
    list_users,
    sync_suap_user,
    update_user_role
)

from ..auth import get_current_user, is_authorized, require_admin, require_suap_sync_secret
from ..database import get_db
from ..models.user import User

router = APIRouter(prefix="/users", tags=["users"])

def object_user_serialize(user):
    return UserResponse.model_validate(user).model_dump(mode="json")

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
def post_suap_user(sync_data: SuapUserSync, session: Session = Depends(get_db)):
    try:
        user = sync_suap_user(sync_data, session=session)
    except ValueError as error:
        return JSONResponse({"error": str(error)}, status_code=409)
    return JSONResponse(object_user_serialize(user), status_code=200)

@router.put("/{user_id}/role", dependencies=[Depends(require_admin)])
def put_user_role(
    user_id: str,
    role_data: UserRoleUpdate,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_db),
):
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
