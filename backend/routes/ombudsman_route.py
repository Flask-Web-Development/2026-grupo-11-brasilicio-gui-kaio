from uuid import UUID

from ..models.user import Role
from ..auth import AdminMasterPrincipal, get_current_user
from ..database import get_db
from ..schemas.ombudsman_message import (
    OmbudsmanMessageCreate,
    OmbudsmanMessageResponse,
    OmbudsmanMessageUpdate,
)
from ..schemas.ombudsman_question import (
    OmbudsmanQuestionCreate,
    OmbudsmanQuestionResponse,
    OmbudsmanQuestionUpdate,
)
from ..services.ombudsman_service import (
    create_message,
    create_question,
    get_message,
    get_question,
    list_messages,
    list_questions,
    remove_message,
    update_message,
    update_question,
    close_question,
    hide_question
)
from fastapi import APIRouter, Depends, Request, Response
from fastapi.responses import JSONResponse
from pydantic import ValidationError
from sqlalchemy.orm import Session
from ..models.user import User

router = APIRouter(prefix="/ombudsman", tags=["ombudsman"])

CurrentPrincipal = User | AdminMasterPrincipal

def is_admin(user: CurrentPrincipal) -> bool:
    return user.role == Role.ADMIN

def can_access_question(question, user: CurrentPrincipal) -> bool:
    return is_admin(user) or question.user_id == user.user_id

def object_question_serialize(question):
    return OmbudsmanQuestionResponse.model_validate(question).model_dump(mode="json")

def object_message_serialize(message):
    return OmbudsmanMessageResponse.model_validate(message).model_dump(mode="json")

def validation_error_response(error: ValidationError):
    return JSONResponse({"errors": error.errors(include_context=False)}, status_code=400)


@router.get("/question")
@router.get("/questions")
def get_questions(
    current_user: CurrentPrincipal = Depends(get_current_user),
    session: Session = Depends(get_db),
):
    admin = is_admin(current_user)
    questions = list_questions(
        session,
        None if admin else current_user.user_id,
        include_deleted=admin,
    )
    return JSONResponse(
        [object_question_serialize(question) for question in questions],
        status_code=200,
    )

@router.post("/question")
@router.post("/questions")
async def post_question(
    request: Request,
    current_user: CurrentPrincipal = Depends(get_current_user),
    session: Session = Depends(get_db),
):
    try:
        question_data = OmbudsmanQuestionCreate.model_validate(await request.json())
    except ValidationError as error:
        return validation_error_response(error)
    except (ValueError, UnicodeDecodeError):
        return JSONResponse({"errors": []}, status_code=400)

    if current_user.user_id is None:
        return JSONResponse(
            {"error": "A SUAP user is required to create a question"},
            status_code=403,
        )
    question = create_question(question_data, current_user.user_id, session)
    return JSONResponse(object_question_serialize(question), status_code=201)

@router.get("/question/{question_id}")
@router.get("/questions/{question_id}")
def get_question_by_id(
    question_id: UUID,
    current_user: CurrentPrincipal = Depends(get_current_user),
    session: Session = Depends(get_db),
):
    question = get_question(question_id, session)
    if question is None or (question.deleted_at is not None and not is_admin(current_user)):
        return JSONResponse({"error": "Question not found"}, status_code=404)
    if not can_access_question(question, current_user):
        return Response(status_code=403)
    return JSONResponse(object_question_serialize(question), status_code=200)

@router.put("/question/{question_id}")
@router.put("/questions/{question_id}")
async def put_question(
    question_id: UUID,
    request: Request,
    current_user: CurrentPrincipal = Depends(get_current_user),
    session: Session = Depends(get_db),
):
    try:
        question_data = OmbudsmanQuestionUpdate.model_validate(await request.json())
    except ValidationError as error:
        return validation_error_response(error)
    except (ValueError, UnicodeDecodeError):
        return JSONResponse({"errors": []}, status_code=400)

    question = get_question(question_id, session)
    if question is None or (question.deleted_at is not None and not is_admin(current_user)):
        return JSONResponse({"error": "Question not found"}, status_code=404)
    if not can_access_question(question, current_user):
        return Response(status_code=403)
    try:
        question = update_question(question, question_data, session)
    except ValueError as error:
        return JSONResponse({"error": str(error)}, status_code=400)
    return JSONResponse(object_question_serialize(question), status_code=200)

@router.delete("/question/{question_id}")
@router.delete("/questions/{question_id}")
def delete_question(
    question_id: UUID,
    current_user: CurrentPrincipal = Depends(get_current_user),
    session: Session = Depends(get_db),
):
    question = get_question(question_id, session)
    if question is None or (question.deleted_at is not None and not is_admin(current_user)):
        return JSONResponse({"error": "Question not found"}, status_code=404)
    if not can_access_question(question, current_user):
        return Response(status_code=403)
    if is_admin(current_user):
        close_question(question, session)
    else:
        hide_question(question, session)
    return Response(status_code=204)

@router.get("/question/{question_id}/message")
@router.get("/questions/{question_id}/messages")
def get_question_messages(
    question_id: UUID,
    current_user: CurrentPrincipal = Depends(get_current_user),
    session: Session = Depends(get_db),
):
    question = get_question(question_id, session)
    if question is None or (question.deleted_at is not None and not is_admin(current_user)):
        return JSONResponse({"error": "Question not found"}, status_code=404)
    if not can_access_question(question, current_user):
        return Response(status_code=403)
    return JSONResponse(
        [
            object_message_serialize(message)
            for message in list_messages(
                session, question_id, include_deleted=is_admin(current_user)
            )
        ],
        status_code=200,
    )

@router.post("/question/{question_id}/message")
@router.post("/questions/{question_id}/messages")
async def post_question_message(
    question_id: UUID,
    request: Request,
    current_user: CurrentPrincipal = Depends(get_current_user),
    session: Session = Depends(get_db),
):
    try:
        message_data = OmbudsmanMessageCreate.model_validate(await request.json())
    except ValidationError as error:
        return validation_error_response(error)
    except (ValueError, UnicodeDecodeError):
        return JSONResponse({"errors": []}, status_code=400)

    question = get_question(question_id, session)
    if question is None or question.deleted_at is not None:
        return JSONResponse({"error": "Question not found"}, status_code=404)
    if not can_access_question(question, current_user):
        return Response(status_code=403)
    if current_user.user_id is None:
        return JSONResponse(
            {"error": "A SUAP user is required to send a message"}, status_code=403
        )
    message = create_message(
        message_data,
        question.ombudsman_question_id,
        current_user.user_id,
        current_user.role,
        session,
    )
    return JSONResponse(object_message_serialize(message), status_code=201)

@router.get("/message/{message_id}")
@router.get("/messages/{message_id}")
def get_message_by_id(
    message_id: UUID,
    current_user: CurrentPrincipal = Depends(get_current_user),
    session: Session = Depends(get_db),
):
    message = get_message(message_id, session)
    if message is None or (message.deleted_at is not None and not is_admin(current_user)):
        return JSONResponse({"error": "Message not found"}, status_code=404)
    question = get_question(message.ombudsman_question_id, session)
    if question is None or (question.deleted_at is not None and not is_admin(current_user)):
        return JSONResponse({"error": "Message not found"}, status_code=404)
    if not can_access_question(question, current_user):
        return Response(status_code=403)
    return JSONResponse(object_message_serialize(message), status_code=200)

@router.put("/message/{message_id}")
@router.put("/messages/{message_id}")
async def put_message(
    message_id: UUID,
    request: Request,
    current_user: CurrentPrincipal = Depends(get_current_user),
    session: Session = Depends(get_db),
):
    try:
        message_data = OmbudsmanMessageUpdate.model_validate(await request.json())
    except ValidationError as error:
        return validation_error_response(error)
    except (ValueError, UnicodeDecodeError):
        return JSONResponse({"errors": []}, status_code=400)

    message = get_message(message_id, session)
    if message is None or message.deleted_at is not None:
        return JSONResponse({"error": "Message not found"}, status_code=404)
    question = get_question(message.ombudsman_question_id, session)
    if question is None or question.deleted_at is not None:
        return JSONResponse({"error": "Message not found"}, status_code=404)
    if not can_access_question(question, current_user) or message.user_id != current_user.user_id:
        return Response(status_code=403)
    message = update_message(message, message_data, session)
    return JSONResponse(object_message_serialize(message), status_code=200)

@router.delete("/message/{message_id}")
@router.delete("/messages/{message_id}")
def delete_message(
    message_id: UUID,
    current_user: CurrentPrincipal = Depends(get_current_user),
    session: Session = Depends(get_db),
):
    message = get_message(message_id, session)
    if message is None or message.deleted_at is not None:
        return JSONResponse({"error": "Message not found"}, status_code=404)
    question = get_question(message.ombudsman_question_id, session)
    if question is None or question.deleted_at is not None:
        return JSONResponse({"error": "Message not found"}, status_code=404)
    if not can_access_question(question, current_user) or (
        not is_admin(current_user) and message.user_id != current_user.user_id
    ):
        return Response(status_code=403)
    remove_message(message, session)
    return Response(status_code=204)
