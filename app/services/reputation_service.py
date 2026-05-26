from sqlalchemy.orm import Session

from app.models.enums import ReputationAction
from app.repositories import reputation_repo

POINTS: dict[ReputationAction, int] = {
    ReputationAction.CREATE_PROBLEM: 5,
    ReputationAction.CREATE_INITIATIVE: 20,
    ReputationAction.JOIN_INITIATIVE: 10,
    ReputationAction.COMMENT: 1,
    ReputationAction.VOTE: 2,
    ReputationAction.RECEIVE_SUPPORT: 15,
    ReputationAction.COMPLETE_ACTIVITY: 30,
}

LEVELS = [
    ("Semilla", 0, 50),
    ("Brote", 50, 150),
    ("Raíz", 150, 400),
    ("Tronco", 400, 1000),
    ("Bosque", 1000, None),
]


def level_for(points: int) -> dict:
    for name, lo, hi in LEVELS:
        if hi is None or points < hi:
            progress = round((points - lo) / (hi - lo), 2) if hi else 1.0
            return {
                "name": name,
                "next_level_at": hi,
                "progress_to_next": min(progress, 1.0),
            }
    return {"name": "Bosque", "next_level_at": None, "progress_to_next": 1.0}


def add_event(
    db: Session,
    *,
    user_id: int,
    action: ReputationAction,
    ref_type: str | None = None,
    ref_id: int | None = None,
    override_points: int | None = None,
) -> None:
    points = override_points if override_points is not None else POINTS[action]
    reputation_repo.add_event(
        db,
        user_id=user_id,
        action=action,
        points=points,
        ref_type=ref_type,
        ref_id=ref_id,
    )


def get_score(db: Session, user_id: int) -> int:
    return reputation_repo.get_score(db, user_id)


def get_scores_batch(db: Session, user_ids: list[int]) -> dict[int, int]:
    return reputation_repo.get_scores_batch(db, user_ids)
