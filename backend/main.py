import os
import secrets
from dotenv import load_dotenv

from fastapi import Depends, FastAPI, HTTPException, Request, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import ValidationError
from sqlalchemy.orm import Session

from .auth import (
    AdminMasterPrincipal,
    create_access_token,
    require_suap_sync_secret,
)
from .database import create_db, get_db
from .models.user import User
from .models.post_tag import post_tags
from .routes.image_route import router as image_router
from .routes.ombudsman_route import router as ombudsman_router
from .routes.post_route import router as post_router
from .schemas.login import LoginMaster, LoginSuap, SuapOAuthLogin
from .routes.tag_route import router as tag_router
from .routes.user_route import router as user_router
from .services.post_service import purge_expired_posts
from .services.user_service import authenticate_admin_master, authenticate_suap_user

load_dotenv(os.path.join(os.path.dirname(__file__), ".env"))

app = FastAPI()

cors_origins = [
    origin.strip()
    for origin in os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)
app.include_router(tag_router)
app.include_router(user_router)
app.include_router(image_router)
app.include_router(post_router)
app.include_router(ombudsman_router)


async def _request_json(request: Request):
    try:
        return await request.json()
    except (ValueError, UnicodeDecodeError):
        return None


@app.post("/login")
async def login(request: Request, session: Session = Depends(get_db)):
    try:
        login_request = LoginSuap.model_validate(await _request_json(request))
        user = authenticate_suap_user(
            login_request.username,
            login_request.password.get_secret_value(),
            session=session,
        )
    except (ValueError, ValidationError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Wrong username or password",
        )

    access_token = create_access_token(user, {"role": str(user.role)})
    return {"access_token": access_token}


@app.post("/login/oauth")
async def login_suap_oauth(
    request: Request,
    _: None = Depends(require_suap_sync_secret),
    session: Session = Depends(get_db),
):
    try:
        login_request = SuapOAuthLogin.model_validate(await _request_json(request))
    except ValidationError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={"errors": error.errors(include_context=False)},
        ) from error

    user = session.get(User, login_request.user_id)
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="SUAP user has not been synchronized",
        )
    access_token = create_access_token(user, {"role": str(user.role)})
    return {"access_token": access_token}


@app.post("/login/master")
async def login_admin_master(request: Request):
    try:
        login_request = LoginMaster.model_validate(await _request_json(request))
    except ValidationError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={"errors": error.errors(include_context=False)},
        ) from error

    try:
        authenticated = authenticate_admin_master(
            login_request.username,
            login_request.password.get_secret_value(),
        )
    except RuntimeError as error:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(error),
        ) from error
    if not authenticated:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Wrong username or password",
        )

    access_token = create_access_token(
        AdminMasterPrincipal(),
        {"role": "ADMIN", "admin_master": True},
    )
    return {"access_token": access_token}


@app.get("/maintenance/purge-expired-posts")
def purge_expired_posts_route(
    request: Request,
    session: Session = Depends(get_db),
):
    expected = os.getenv("CRON_SECRET")
    provided = request.headers.get("Authorization", "")
    if not expected:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="CRON_SECRET is not configured",
        )
    if not secrets.compare_digest(provided, f"Bearer {expected}"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Unauthorized",
        )
    return {"purged_posts": purge_expired_posts(session=session)}


@app.on_event("startup")
def on_startup():
    if os.getenv("VERCEL") and (
        len(os.getenv("SECRET_KEY", "dev")) < 32
        or len(os.getenv("JWT_SECRET_KEY", "super-secret")) < 32
    ):
        raise RuntimeError(
            "SECRET_KEY and JWT_SECRET_KEY must contain at least 32 characters"
        )
    create_db()