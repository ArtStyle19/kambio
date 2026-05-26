from datetime import datetime, timedelta

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.enums import ReputationAction
from app.models.reputation import Badge, ReputationEvent, UserBadge
from app.models.user import User


def add_event(
    db: Session,
    *,
    user_id: int,
    action: ReputationAction,
    points: int,
    ref_type: str | None = None,
    ref_id: int | None = None,
) -> ReputationEvent:
    ev = ReputationEvent(
        user_id=user_id,
        action=action,
        points=points,
        ref_type=ref_type,
        ref_id=ref_id,
    )
    db.add(ev)
    db.flush()
    return ev


def get_score(db: Session, user_id: int) -> int:
    stmt = select(func.coalesce(func.sum(ReputationEvent.points), 0)).where(
        ReputationEvent.user_id == user_id
    )
    return db.execute(stmt).scalar_one()


def get_scores_batch(db: Session, user_ids: list[int]) -> dict[int, int]:
    if not user_ids:
        return {}
    stmt = (
        select(
            ReputationEvent.user_id,
            func.coalesce(func.sum(ReputationEvent.points), 0).label("points"),
        )
        .where(ReputationEvent.user_id.in_(user_ids))
        .group_by(ReputationEvent.user_id)
    )
    return {row.user_id: row.points for row in db.execute(stmt)}


def get_events(db: Session, user_id: int, limit: int = 20) -> list[ReputationEvent]:
    return (
        db.query(ReputationEvent)
        .filter(ReputationEvent.user_id == user_id)
        .order_by(ReputationEvent.created_at.desc())
        .limit(limit)
        .all()
    )


def leaderboard(
    db: Session,
    *,
    district: str | None = None,
    period: str = "all",
    limit: int = 50,
) -> list[dict]:
    stmt = (
        select(
            User.id,
            User.name,
            User.district,
            User.avatar_url,
            func.coalesce(func.sum(ReputationEvent.points), 0).label("points"),
        )
        .join(ReputationEvent, ReputationEvent.user_id == User.id)
        .group_by(User.id)
        .order_by(func.sum(ReputationEvent.points).desc())
        .limit(limit)
    )
    if district:
        stmt = stmt.where(User.district == district)
    if period == "week":
        since = datetime.utcnow() - timedelta(days=7)
        stmt = stmt.where(ReputationEvent.created_at >= since)
    elif period == "month":
        since = datetime.utcnow() - timedelta(days=30)
        stmt = stmt.where(ReputationEvent.created_at >= since)
    return [dict(row._mapping) for row in db.execute(stmt)]


def get_badge_by_code(db: Session, code: str) -> Badge | None:
    return db.query(Badge).filter(Badge.code == code).first()


def has_badge(db: Session, user_id: int, badge_code: str) -> bool:
    return (
        db.query(UserBadge)
        .join(Badge)
        .filter(UserBadge.user_id == user_id, Badge.code == badge_code)
        .first()
        is not None
    )


def award_badge(db: Session, user_id: int, badge: Badge) -> UserBadge:
    ub = UserBadge(user_id=user_id, badge_id=badge.id)
    db.add(ub)
    db.flush()
    return ub


def get_user_badges(db: Session, user_id: int) -> list[UserBadge]:
    return (
        db.query(UserBadge)
        .filter(UserBadge.user_id == user_id)
        .order_by(UserBadge.awarded_at.asc())
        .all()
    )
