from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
import os
import secrets
from uuid import uuid4

import jwt
from fastapi import Depends, Header, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from .database import get_db
from .models.user import Role, User

ADMIN_MASTER_SUBJECT = "admin-master"
bearer_scheme = HTTPBearer(auto_error=False)

@dataclass(frozen=True)
class AdminMasterPrincipal:
    user_id: str | None = None
    role: Role = Role.ADMIN

def _jwt_secret_key() -> str:
    secret = os.getenv("JWT_SECRET_KEY", "super-secret")
    if os.getenv("VERCEL") and len(secret) < 32:
        raise RuntimeError("JWT_SECRET_KEY must contain at least 32 characters")
    return secret


def create_access_token(
    principal: User | AdminMasterPrincipal,
    additional_claims: dict[str, object] | None = None,
) -> str:
    now = datetime.now(timezone.utc)
    subject = (
        ADMIN_MASTER_SUBJECT
        if isinstance(principal, AdminMasterPrincipal)
        else str(principal.get_user_id())
    )
    claims: dict[str, object] = {
        "sub": subject,
        "iat": now,
        "nbf": now,
        "exp": now + timedelta(hours=8),
        "jti": str(uuid4()),
        "type": "access",
        "fresh": False,
    }
    if additional_claims:
        claims.update(additional_claims)
    return jwt.encode(claims, _jwt_secret_key(), algorithm="HS256")


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    session: Session = Depends(get_db),
) -> User | AdminMasterPrincipal:
    unauthorized = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Unauthorized",
        headers={"WWW-Authenticate": "Bearer"},
    )
    if credentials is None:
        raise unauthorized

    try:
        claims = jwt.decode(
            credentials.credentials,
            _jwt_secret_key(),
            algorithms=["HS256"],
            options={"require": ["exp", "sub", "type"]},
        )
    except RuntimeError as error:
        raise HTTPException(status_code=503, detail=str(error)) from error
    except jwt.PyJWTError as error:
        raise unauthorized from error

    if claims.get("type") != "access" or not isinstance(claims.get("sub"), str):
        raise unauthorized
    if claims["sub"] == ADMIN_MASTER_SUBJECT:
        return AdminMasterPrincipal()

    user = session.get(User, claims["sub"])
    if user is None:
        raise unauthorized
    return user


def require_admin(
    user: User | AdminMasterPrincipal = Depends(get_current_user),
) -> User | AdminMasterPrincipal:
    if user.role != Role.ADMIN:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Forbidden")
    return user


def require_suap_sync_secret(
    provided: str | None = Header(default=None, alias="X-SUAP-Sync-Secret"),
) -> None:
    expected = os.getenv("SUAP_SYNC_SECRET")
    if not expected or not provided or not secrets.compare_digest(provided, expected):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Unauthorized")


def is_authorized(
    user_id: str,
    user: User | AdminMasterPrincipal = Depends(get_current_user),
) -> bool:
    return user.role == Role.ADMIN or (
        isinstance(user, User) and user.user_id == user_id
    )
