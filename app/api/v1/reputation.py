from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.auth.deps import get_current_user
from app.database.session import get_db
from app.models.user import User
from app.repositories import reputation_repo, user_repo
from app.schemas.reputation import LeaderboardEntry, LeaderboardOut, ReputationEventOut, ReputationMeOut
from app.schemas.user import BadgeOut, ReputationSummary, UserPublicOut
from app.services import reputation_service

router = APIRouter()


def _build_reputation_out(db: Session, user_id: int) -> ReputationMeOut:
    points = reputation_service.get_score(db, user_id)
    lv = reputation_service.level_for(points)
    user_badges = reputation_repo.get_user_badges(db, user_id)
    badges_out = [
        BadgeOut(
            code=ub.badge.code,
            name=ub.badge.name,
            icon=ub.badge.icon,
            description=ub.badge.description,
            awarded_at=ub.awarded_at,
        )
        for ub in user_badges
    ]
    events = reputation_repo.get_events(db, user_id, limit=20)
    history = [
        ReputationEventOut(
            action=ev.action,
            points=ev.points,
            ref_type=ev.ref_type,
            ref_id=ev.ref_id,
            created_at=ev.created_at,
        )
        for ev in events
    ]
    return ReputationMeOut(
        points=points,
        level=lv["name"],
        next_level_at=lv["next_level_at"],
        progress_to_next=lv["progress_to_next"],
        badges=badges_out,
        history=history,
    )


@router.get("/me", response_model=ReputationMeOut)
def my_reputation(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return _build_reputation_out(db, user.id)


@router.get("/leaderboard", response_model=LeaderboardOut)
def leaderboard(
    district: str | None = Query(default=None),
    period: str = Query(default="all", pattern="^(all|week|month)$"),
    db: Session = Depends(get_db),
):
    rows = reputation_repo.leaderboard(db, district=district, period=period)
    items = [
        LeaderboardEntry(
            rank=i + 1,
            user_id=row["id"],
            name=row["name"],
            district=row["district"],
            avatar_url=row.get("avatar_url"),
            points=row["points"],
            level=reputation_service.level_for(row["points"])["name"],
        )
        for i, row in enumerate(rows)
    ]
    return LeaderboardOut(items=items, period=period, district=district)


@router.get("/users/{user_id}", response_model=UserPublicOut)
def public_profile(user_id: int, db: Session = Depends(get_db)):
    from app.core.errors import NotFound
    user = user_repo.get_by_id(db, user_id)
    if not user:
        raise NotFound("Usuario no encontrado")
    points = reputation_service.get_score(db, user_id)
    lv = reputation_service.level_for(points)
    user_badges = reputation_repo.get_user_badges(db, user_id)
    badges_out = [
        BadgeOut(
            code=ub.badge.code,
            name=ub.badge.name,
            icon=ub.badge.icon,
            description=ub.badge.description,
            awarded_at=ub.awarded_at,
        )
        for ub in user_badges
    ]
    return UserPublicOut(
        id=user.id,
        name=user.name,
        district=user.district,
        avatar_url=user.avatar_url,
        bio=user.bio,
        reputation=ReputationSummary(
            points=points,
            level=lv["name"],
            next_level_at=lv["next_level_at"],
            progress_to_next=lv["progress_to_next"],
        ),
        badges=badges_out,
    )
