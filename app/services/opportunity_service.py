from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.errors import Conflict, Forbidden, NotFound
from app.models.opportunity import OpportunityUnlock
from app.models.user import User
from app.repositories import opportunity_repo
from app.services import reputation_service


def list_for(db: Session, *, user: User) -> list[dict]:
    score = reputation_service.get_score(db, user.id)
    claimed_ids = opportunity_repo.get_claimed_ids(db, user.id)
    counts = opportunity_repo.get_all_unlock_counts(db)
    result = []
    for opp in opportunity_repo.list_all(db):
        claimed = opp.id in claimed_ids
        unlocked = score >= opp.min_reputation
        if claimed:
            status, reason = "claimed", None
        elif unlocked:
            status, reason = "unlocked", None
        else:
            diff = opp.min_reputation - score
            status = "locked"
            reason = f"Necesitas {diff} puntos más (tienes {score}, mínimo {opp.min_reputation})"
        slots_left = max(opp.slots - counts.get(opp.id, 0), 0)
        result.append(
            {
                "id": opp.id,
                "title": opp.title,
                "description": opp.description,
                "type": opp.type,
                "min_reputation": opp.min_reputation,
                "slots": opp.slots,
                "slots_left": slots_left,
                "provider": opp.provider,
                "image_url": opp.image_url,
                "status": status,
                "reason": reason,
            }
        )
    return result


def claim(db: Session, *, user: User, opportunity_id: int) -> OpportunityUnlock:
    opp = opportunity_repo.get_by_id(db, opportunity_id)
    if not opp:
        raise NotFound("Oportunidad no encontrada")

    score = reputation_service.get_score(db, user.id)
    if score < opp.min_reputation:
        diff = opp.min_reputation - score
        raise Forbidden(f"Necesitas {diff} puntos más para desbloquear esta oportunidad")

    taken = opportunity_repo.get_unlock_count(db, opportunity_id)
    if taken >= opp.slots:
        raise Conflict("No quedan cupos disponibles para esta oportunidad")

    existing = opportunity_repo.get_claim(db, user.id, opportunity_id)
    if existing:
        return existing

    try:
        return opportunity_repo.create_claim(db, user.id, opportunity_id)
    except IntegrityError:
        db.rollback()
        existing = opportunity_repo.get_claim(db, user.id, opportunity_id)
        if existing:
            return existing
        raise Conflict("No se pudo reclamar la oportunidad")
