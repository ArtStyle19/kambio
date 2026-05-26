from datetime import datetime

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.post import Comment
from app.models.proposal import Proposal, ProposalOption, Vote


def get_by_id(db: Session, proposal_id: int) -> Proposal | None:
    return db.get(Proposal, proposal_id)


def list_proposals(
    db: Session,
    *,
    district: str | None = None,
    open_only: bool | None = None,
    page: int = 1,
    size: int = 20,
) -> tuple[list[Proposal], int]:
    q = db.query(Proposal)
    if district:
        q = q.filter(Proposal.district == district)
    now = datetime.utcnow()
    if open_only is True:
        q = q.filter(Proposal.deadline > now)
    elif open_only is False:
        q = q.filter(Proposal.deadline <= now)
    total = q.count()
    items = q.order_by(Proposal.deadline.asc()).offset((page - 1) * size).limit(size).all()
    return items, total


def create(db: Session, *, author_id: int, title: str, description: str, district: str, deadline: datetime) -> Proposal:
    p = Proposal(author_id=author_id, title=title, description=description, district=district, deadline=deadline)
    db.add(p)
    db.flush()
    return p


def create_option(db: Session, *, proposal_id: int, text: str, order: int) -> ProposalOption:
    opt = ProposalOption(proposal_id=proposal_id, text=text, order=order)
    db.add(opt)
    db.flush()
    return opt


def get_option(db: Session, option_id: int) -> ProposalOption | None:
    return db.get(ProposalOption, option_id)


def get_vote(db: Session, user_id: int, proposal_id: int) -> Vote | None:
    return db.query(Vote).filter(Vote.user_id == user_id, Vote.proposal_id == proposal_id).first()


def create_vote(db: Session, *, user_id: int, proposal_id: int, option_id: int) -> Vote:
    v = Vote(user_id=user_id, proposal_id=proposal_id, option_id=option_id)
    db.add(v)
    db.flush()
    return v


def results_for(db: Session, proposal_id: int) -> list[dict]:
    stmt = (
        select(
            ProposalOption.id,
            ProposalOption.text,
            ProposalOption.order,
            func.count(Vote.id).label("votes"),
        )
        .outerjoin(Vote, Vote.option_id == ProposalOption.id)
        .where(ProposalOption.proposal_id == proposal_id)
        .group_by(ProposalOption.id)
        .order_by(ProposalOption.order)
    )
    rows = list(db.execute(stmt).mappings())
    total = sum(r["votes"] for r in rows)
    return [
        {
            "id": r["id"],
            "text": r["text"],
            "votes": r["votes"],
            "percentage": round((r["votes"] / total * 100) if total else 0.0, 1),
        }
        for r in rows
    ]


def create_comment(db: Session, *, proposal_id: int, author_id: int, body: str) -> Comment:
    c = Comment(proposal_id=proposal_id, author_id=author_id, body=body)
    db.add(c)
    db.flush()
    return c


def list_comments(db: Session, *, proposal_id: int, page: int = 1, size: int = 50) -> tuple[list[Comment], int]:
    q = db.query(Comment).filter(Comment.proposal_id == proposal_id)
    total = q.count()
    items = q.order_by(Comment.created_at.asc()).offset((page - 1) * size).limit(size).all()
    return items, total
