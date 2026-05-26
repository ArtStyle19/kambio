from typing import Callable

from sqlalchemy.orm import Session

from app.models.enums import PostType
from app.models.reputation import Badge
from app.repositories import reputation_repo


def _has_any_event(db: Session, user_id: int) -> bool:
    from app.models.reputation import ReputationEvent
    return db.query(ReputationEvent).filter(ReputationEvent.user_id == user_id).first() is not None


def _has_three_problems(db: Session, user_id: int) -> bool:
    from app.models.post import Post
    from app.models.user import User
    user = db.get(User, user_id)
    if not user:
        return False
    count = (
        db.query(Post)
        .filter(Post.author_id == user_id, Post.type == PostType.PROBLEM, Post.district == user.district)
        .count()
    )
    return count >= 3


def _has_initiative_with_5_participants(db: Session, user_id: int) -> bool:
    from app.models.post import Post, Participation
    from app.models.enums import PostType
    initiatives = (
        db.query(Post)
        .filter(Post.author_id == user_id, Post.type.in_([PostType.INITIATIVE, PostType.VOLUNTEER]))
        .all()
    )
    for post in initiatives:
        count = db.query(Participation).filter(Participation.post_id == post.id).count()
        if count >= 5:
            return True
    return False


def _level_tronco_or_more(db: Session, user_id: int) -> bool:
    from app.services.reputation_service import get_score
    return get_score(db, user_id) >= 400


BADGE_RULES: dict[str, Callable[[Session, int], bool]] = {
    "first_step": _has_any_event,
    "local_voice": _has_three_problems,
    "activator": _has_initiative_with_5_participants,
    "civic_leader": _level_tronco_or_more,
}


def evaluate_badges(db: Session, user_id: int) -> list[Badge]:
    awarded: list[Badge] = []
    for code, predicate in BADGE_RULES.items():
        if reputation_repo.has_badge(db, user_id, code):
            continue
        badge = reputation_repo.get_badge_by_code(db, code)
        if badge and predicate(db, user_id):
            reputation_repo.award_badge(db, user_id, badge)
            awarded.append(badge)
    return awarded
