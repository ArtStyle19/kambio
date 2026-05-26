from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.opportunity import Opportunity, OpportunityUnlock


def list_all(db: Session) -> list[Opportunity]:
    return db.query(Opportunity).order_by(Opportunity.min_reputation.asc()).all()


def get_by_id(db: Session, opportunity_id: int) -> Opportunity | None:
    return db.get(Opportunity, opportunity_id)


def get_unlock_count(db: Session, opportunity_id: int) -> int:
    return (
        db.query(OpportunityUnlock)
        .filter(OpportunityUnlock.opportunity_id == opportunity_id)
        .count()
    )


def get_all_unlock_counts(db: Session) -> dict[int, int]:
    stmt = (
        select(OpportunityUnlock.opportunity_id, func.count().label("cnt"))
        .group_by(OpportunityUnlock.opportunity_id)
    )
    return {row.opportunity_id: row.cnt for row in db.execute(stmt)}


def get_claimed_ids(db: Session, user_id: int) -> set[int]:
    rows = db.query(OpportunityUnlock.opportunity_id).filter(
        OpportunityUnlock.user_id == user_id
    ).all()
    return {r[0] for r in rows}


def get_claim(db: Session, user_id: int, opportunity_id: int) -> OpportunityUnlock | None:
    return (
        db.query(OpportunityUnlock)
        .filter(
            OpportunityUnlock.user_id == user_id,
            OpportunityUnlock.opportunity_id == opportunity_id,
        )
        .first()
    )


def create_claim(db: Session, user_id: int, opportunity_id: int) -> OpportunityUnlock:
    unlock = OpportunityUnlock(user_id=user_id, opportunity_id=opportunity_id)
    db.add(unlock)
    db.flush()
    return unlock
