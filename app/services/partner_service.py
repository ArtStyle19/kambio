from sqlalchemy.orm import Session

from app.core.errors import NotFound, Unauthorized
from app.core.security import verify_password
from app.models.partner import Partner
from app.models.user import User
from app.repositories import partner_repo, reputation_repo, user_repo
from app.services import reputation_service


def authenticate_partner(db: Session, api_key: str) -> Partner:
    partners = db.query(Partner).filter(Partner.is_active == True).all()
    for partner in partners:
        if verify_password(api_key, partner.api_key_hash):
            return partner
    raise Unauthorized("API key inválida")


def _build_reputation_response(db: Session, user: User) -> dict:
    points = reputation_service.get_score(db, user.id)
    level_info = reputation_service.level_for(points)
    user_badges = reputation_repo.get_user_badges(db, user.id)
    badges_out = [
        {"code": ub.badge.code, "name": ub.badge.name, "icon": ub.badge.icon}
        for ub in user_badges
    ]
    return {
        "user_id": user.id,
        "name": user.name,
        "district": user.district,
        "points": points,
        "level": level_info["name"],
        "badges": badges_out,
    }


def query_user_reputation(db: Session, partner: Partner, user_id: int) -> dict:
    user = user_repo.get_by_id(db, user_id)

    if not user:
        partner_repo.log_query(
            db,
            partner_id=partner.id,
            user_id=None,
            endpoint=f"/users/{user_id}/reputation",
            result_status="not_found",
        )
        db.commit()
        raise NotFound("Usuario no encontrado o perfil privado")

    if not user.is_public:
        partner_repo.log_query(
            db,
            partner_id=partner.id,
            user_id=user.id,
            endpoint=f"/users/{user_id}/reputation",
            result_status="private",
        )
        db.commit()
        raise NotFound("Usuario no encontrado o perfil privado")

    result = _build_reputation_response(db, user)
    partner_repo.log_query(
        db,
        partner_id=partner.id,
        user_id=user.id,
        endpoint=f"/users/{user_id}/reputation",
        result_status="ok",
    )
    return result


def query_user_lookup(db: Session, partner: Partner, email: str) -> dict:
    user = user_repo.get_by_email(db, email)

    if not user:
        partner_repo.log_query(
            db,
            partner_id=partner.id,
            user_id=None,
            endpoint="/users/lookup",
            query_params=f"email={email}",
            result_status="not_found",
        )
        db.commit()
        raise NotFound("Usuario no encontrado o perfil privado")

    if not user.is_public:
        partner_repo.log_query(
            db,
            partner_id=partner.id,
            user_id=user.id,
            endpoint="/users/lookup",
            query_params=f"email={email}",
            result_status="private",
        )
        db.commit()
        raise NotFound("Usuario no encontrado o perfil privado")

    result = _build_reputation_response(db, user)
    partner_repo.log_query(
        db,
        partner_id=partner.id,
        user_id=user.id,
        endpoint="/users/lookup",
        query_params=f"email={email}",
        result_status="ok",
    )
    return result


def search_users(
    db: Session,
    partner: Partner,
    *,
    district: str | None = None,
    min_score: int = 0,
    page: int = 1,
    size: int = 20,
) -> dict:
    query = db.query(User).filter(User.is_public == True)
    if district:
        query = query.filter(User.district == district)

    users = query.all()
    user_ids = [u.id for u in users]

    if not user_ids:
        partner_repo.log_query(
            db,
            partner_id=partner.id,
            user_id=None,
            endpoint="/users/search",
            query_params=f"district={district}&min_score={min_score}&page={page}&size={size}",
            result_status="ok",
        )
        return {"items": [], "total": 0, "page": page, "size": size}

    scores = reputation_service.get_scores_batch(db, user_ids)

    results = []
    for user in users:
        points = scores.get(user.id, 0)
        if points >= min_score:
            level_info = reputation_service.level_for(points)
            user_badges = reputation_repo.get_user_badges(db, user.id)
            badges_out = [
                {"code": ub.badge.code, "name": ub.badge.name, "icon": ub.badge.icon}
                for ub in user_badges
            ]
            results.append(
                {
                    "user_id": user.id,
                    "name": user.name,
                    "district": user.district,
                    "points": points,
                    "level": level_info["name"],
                    "badges": badges_out,
                }
            )

    results.sort(key=lambda r: r["points"], reverse=True)
    total = len(results)

    start = (page - 1) * size
    end = start + size
    paginated = results[start:end]

    partner_repo.log_query(
        db,
        partner_id=partner.id,
        user_id=None,
        endpoint="/users/search",
        query_params=f"district={district}&min_score={min_score}&page={page}&size={size}",
        result_status="ok",
    )
    return {"items": paginated, "total": total, "page": page, "size": size}
