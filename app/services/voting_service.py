from datetime import datetime

from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.errors import Conflict, DomainError, NotFound
from app.models.enums import ReputationAction
from app.models.proposal import Proposal
from app.models.user import User
from app.repositories import proposal_repo
from app.services import badge_service, reputation_service


def create_proposal(db: Session, *, author: User, payload) -> Proposal:
    if payload.deadline <= datetime.utcnow():
        raise DomainError("El deadline debe ser una fecha futura")
    proposal = proposal_repo.create(
        db,
        author_id=author.id,
        title=payload.title,
        description=payload.description,
        district=payload.district,
        deadline=payload.deadline,
    )
    for i, text in enumerate(payload.options):
        proposal_repo.create_option(db, proposal_id=proposal.id, text=text, order=i)
    return proposal


def cast_vote(db: Session, *, user: User, proposal_id: int, option_id: int) -> dict:
    proposal = proposal_repo.get_by_id(db, proposal_id)
    if not proposal:
        raise NotFound("Propuesta no encontrada")
    if proposal.deadline <= datetime.utcnow():
        raise Conflict("La votación ya está cerrada")

    option = proposal_repo.get_option(db, option_id)
    if not option or option.proposal_id != proposal_id:
        raise NotFound("Opción no válida para esta propuesta")

    existing = proposal_repo.get_vote(db, user.id, proposal_id)
    if existing:
        raise Conflict("Ya votaste en esta propuesta")

    try:
        proposal_repo.create_vote(db, user_id=user.id, proposal_id=proposal_id, option_id=option_id)
    except IntegrityError:
        db.rollback()
        raise Conflict("Ya votaste en esta propuesta")

    reputation_service.add_event(
        db, user_id=user.id, action=ReputationAction.VOTE, ref_type="proposal", ref_id=proposal_id
    )
    badge_service.evaluate_badges(db, user.id)
    return proposal_repo.results_for(db, proposal_id)


def add_comment(db: Session, *, user: User, proposal_id: int, body: str) -> object:
    proposal = proposal_repo.get_by_id(db, proposal_id)
    if not proposal:
        raise NotFound("Propuesta no encontrada")
    comment = proposal_repo.create_comment(db, proposal_id=proposal_id, author_id=user.id, body=body)
    reputation_service.add_event(
        db, user_id=user.id, action=ReputationAction.COMMENT, ref_type="comment", ref_id=comment.id
    )
    badge_service.evaluate_badges(db, user.id)
    return comment
