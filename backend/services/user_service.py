import json
import os
import re
import secrets
from urllib import error, request

from sqlalchemy import select
from sqlalchemy.orm import Session

from ..database import db
from ..models.user import User
from ..schemas.user import SuapUserSync, UserCreate, UserRoleUpdate, UserUpdate


def list_users(session: Session | None = None) -> list[User]:
    active_session = session if session is not None else db.session
    return list(active_session.scalars(select(User)).all())


def get_user(user_id: str, session: Session | None = None) -> User | None:
    active_session = session if session is not None else db.session
    return active_session.get(User, user_id)

def authenticate_admin_master(username: str, password: str) -> bool:
    expected_username = os.getenv("ADMIN_USERNAME")
    expected_password = os.getenv("ADMIN_PASSWORD")
    if not expected_username or not expected_password:
        raise RuntimeError("ADMIN_USERNAME and ADMIN_PASSWORD must be configured")
    username_matches = secrets.compare_digest(username, expected_username)
    password_matches = secrets.compare_digest(password, expected_password)
    return username_matches and password_matches


def create_user(data: UserCreate, session: Session | None = None) -> User:
    user = User(**data.model_dump())
    active_session = session if session is not None else db.session
    active_session.add(user)
    active_session.commit()
    return user


def sync_suap_user(data: SuapUserSync, session: Session | None = None) -> User:
    active_session = session if session is not None else db.session
    user = active_session.get(User, data.user_id)
    profile = data.model_dump(exclude={"user_id"}, exclude_unset=True)

    if user is None:
        user = User(user_id=data.user_id, **profile)
        active_session.add(user)
    else:
        for field, value in profile.items():
            setattr(user, field, value)

    active_session.commit()
    return user


def authenticate_suap_user(
    identifier: str, password: str, session: Session | None = None
) -> User:
    normalized_identifier = identifier.strip()
    if re.fullmatch(r"[A-Za-z0-9]{1,20}", normalized_identifier) is None:
        raise ValueError("SUAP login requires a valid matrícula")

    base_url = os.getenv("SUAP_PUBLIC_API_URL", "https://suap.ifrn.edu.br").rstrip("/")
    payload = json.dumps({
        "username": normalized_identifier,
        "password": password,
    }).encode()
    token_request = request.Request(
        f"{base_url}/api/token/pair",
        data=payload,
        headers={"Content-Type": "application/json", "Accept": "application/json"},
        method="POST",
    )

    try:
        with request.urlopen(token_request, timeout=10) as response:
            token_data = json.loads(response.read())
    except (error.HTTPError, error.URLError, TimeoutError, ValueError) as exc:
        raise ValueError("Invalid SUAP credentials") from exc

    access_token = token_data.get("access") if isinstance(token_data, dict) else None
    if not isinstance(access_token, str) or not access_token:
        raise ValueError("Invalid SUAP authentication response")

    identity_request = request.Request(
        f"{base_url}/api/rh/eu/",
        headers={"Authorization": f"Bearer {access_token}", "Accept": "application/json"},
    )
    try:
        with request.urlopen(identity_request, timeout=10) as response:
            identity = json.loads(response.read())
    except (error.HTTPError, error.URLError, TimeoutError, ValueError) as exc:
        raise ValueError("Unable to retrieve SUAP identity") from exc

    if not isinstance(identity, dict):
        raise ValueError("SUAP returned an invalid identity")

    user_id = next(
        (
            identity[field].strip()
            for field in ("identificacao", "matricula", "username")
            if isinstance(identity.get(field), str) and identity[field].strip()
        ),
        None,
    )
    if user_id is None:
        raise ValueError("SUAP returned an invalid identity")

    email = identity.get("email")
    profile = {
        "user_id": user_id,
        "name": identity.get("nome") or identity.get("name"),
        "email": email.strip() if isinstance(email, str) and email.strip() else None,
        "photo": identity.get("url_foto_75x100") or identity.get("photo"),
        "course": identity.get("curso") or identity.get("course"),
        "campus": identity.get("campus"),
    }
    return sync_suap_user(SuapUserSync.model_validate(profile), session=session)


def update_user(
    user: User, data: UserUpdate, session: Session | None = None
) -> User:
    active_session = session if session is not None else db.session
    values = data.model_dump(exclude_unset=True)
    for field, value in values.items():
        setattr(user, field, value)
    active_session.commit()
    return user


def update_user_role(
    user: User,
    data: UserRoleUpdate,
    actor_id: str | None,
    session: Session | None = None,
) -> User:
    active_session = session if session is not None else db.session
    if actor_id is not None and user.user_id == actor_id:
        raise ValueError("Administrators cannot change their own role")
    user.role = data.role
    active_session.commit()
    return user
