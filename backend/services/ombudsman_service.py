from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from ..database import utc_now
from ..models.ombudsman_message import OmbudsmanMessage
from ..models.ombudsman_question import OmbudsmanQuestion, Status
from ..models.user import Role
from ..schemas.ombudsman_message import OmbudsmanMessageCreate, OmbudsmanMessageUpdate
from ..schemas.ombudsman_question import OmbudsmanQuestionCreate, OmbudsmanQuestionUpdate

def list_questions(
    session: Session,
    user_id: str | None = None,
    include_deleted: bool = False,
) -> list[OmbudsmanQuestion]:
    statement = select(OmbudsmanQuestion).order_by(OmbudsmanQuestion.created_at.desc())
    if not include_deleted:
        statement = statement.where(OmbudsmanQuestion.deleted_at.is_(None))
    if user_id is not None:
        statement = statement.where(OmbudsmanQuestion.user_id == user_id)
    return list(session.scalars(statement).all())

def list_messages(
    session: Session, question_id: UUID, include_deleted: bool = False
) -> list[OmbudsmanMessage]:
    statement = select(OmbudsmanMessage).order_by(OmbudsmanMessage.created_at.asc()).where(OmbudsmanMessage.ombudsman_question_id == question_id)
    if not include_deleted:
        statement = statement.where(OmbudsmanMessage.deleted_at.is_(None))
    return list(session.scalars(statement).all())

def get_message(message_id: UUID, session: Session) -> OmbudsmanMessage | None:
    return session.get(OmbudsmanMessage, message_id)

def create_message(
    data: OmbudsmanMessageCreate,
    question_id: UUID,
    user_id: str,
    role: Role,
    session: Session,
) -> OmbudsmanMessage:
    question = session.get(OmbudsmanQuestion, question_id)
    if question is None or question.deleted_at is not None:
        raise ValueError("Question not found")

    message = OmbudsmanMessage(
        ombudsman_question_id=question_id,
        user_id=user_id,
        **data.model_dump(),
    )
    if role == Role.ADMIN:
        if question.status != Status.FECHADO:
            question.status = Status.RESPONDIDO
    else:
        question.status = Status.PENDENTE
    session.add(message)
    session.commit()
    return message

def remove_message(message: OmbudsmanMessage, session: Session) -> None:
    message.deleted_at = utc_now()
    session.commit()
    return None

def update_message(
    message: OmbudsmanMessage, data: OmbudsmanMessageUpdate, session: Session
) -> OmbudsmanMessage:
    values = data.model_dump(exclude_unset=True)

    if "content" in values:
        message.content = values["content"]

    session.commit()

    return message

def get_question(question_id: UUID, session: Session) -> OmbudsmanQuestion | None:
    return session.get(OmbudsmanQuestion, question_id)

def create_question(
    data: OmbudsmanQuestionCreate, user_id: str, session: Session
) -> OmbudsmanQuestion:
    question = OmbudsmanQuestion(**data.model_dump(), user_id=user_id)

    session.add(question)
    session.commit()

    return question

def hide_question(question: OmbudsmanQuestion, session: Session) -> None:
    question.status = Status.FECHADO
    question.deleted_at = utc_now()
    session.commit()
    return None

def update_question(
    question: OmbudsmanQuestion, data: OmbudsmanQuestionUpdate, session: Session
) -> OmbudsmanQuestion:
    values = data.model_dump(exclude_unset=True)

    for field in ("title", "content", "type"):
        if field in values and values[field] is None:
            raise ValueError(f"{field} cannot be null")

    if "status" in values:
        next_status = values["status"]
        if next_status is None:
            raise ValueError("status cannot be null")
        if question.deleted_at is not None:
            raise ValueError("Hidden questions cannot change status")
        if not (
            (question.status == Status.RESPONDIDO and next_status == Status.FECHADO)
            or (question.status == Status.FECHADO and next_status == Status.RESPONDIDO)
        ):
            raise ValueError("Invalid question status transition")

    if "title" in values:
        question.title = values["title"]
    if "content" in values:
        question.content = values["content"]
    if "type" in values:
        question.type = values["type"]
    if "status" in values:
        question.status = values["status"]

    session.commit()

    return question

def close_question(question: OmbudsmanQuestion, session: Session) -> None:
    if question.deleted_at is not None:
        raise ValueError("Hidden questions cannot be changed")
    if question.status != Status.RESPONDIDO:
        raise ValueError("Only answered questions can be closed")

    question.status = Status.FECHADO
    session.commit()
    return None