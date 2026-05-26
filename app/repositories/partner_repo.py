from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.partner import Partner, PartnerQueryLog


def log_query(
    db: Session,
    *,
    partner_id: int,
    user_id: int | None = None,
    endpoint: str,
    query_params: str | None = None,
    result_status: str = "ok",
) -> PartnerQueryLog:
    log = PartnerQueryLog(
        partner_id=partner_id,
        user_id=user_id,
        endpoint=endpoint,
        query_params=query_params,
        result_status=result_status,
    )
    db.add(log)
    db.flush()
    return log


def get_access_log_for_user(
    db: Session,
    *,
    user_id: int,
    page: int = 1,
    size: int = 20,
) -> tuple[list[dict], int]:
    count_stmt = (
        select(func.count())
        .select_from(PartnerQueryLog)
        .where(PartnerQueryLog.user_id == user_id)
    )
    total = db.execute(count_stmt).scalar_one()

    stmt = (
        select(
            Partner.name.label("partner_name"),
            Partner.tier.label("partner_tier"),
            PartnerQueryLog.endpoint,
            PartnerQueryLog.result_status,
            PartnerQueryLog.queried_at,
        )
        .join(Partner, PartnerQueryLog.partner_id == Partner.id)
        .where(PartnerQueryLog.user_id == user_id)
        .order_by(PartnerQueryLog.queried_at.desc())
        .offset((page - 1) * size)
        .limit(size)
    )
    rows = db.execute(stmt).all()

    items = [
        {
            "partner_name": row.partner_name,
            "partner_tier": row.partner_tier.value if row.partner_tier else "unknown",
            "endpoint": row.endpoint,
            "result_status": row.result_status,
            "queried_at": row.queried_at,
        }
        for row in rows
    ]

    return items, total
