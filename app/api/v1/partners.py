from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.auth.deps import get_partner
from app.database.session import get_db
from app.models.partner import Partner
from app.schemas.partner import PartnerOut, PartnerReputationOut
from app.services import partner_service

router = APIRouter()


@router.get("/me", response_model=PartnerOut)
def external_me(partner: Partner = Depends(get_partner)):
    return partner


@router.get("/users/{user_id}/reputation", response_model=PartnerReputationOut)
def get_user_reputation(
    user_id: int,
    partner: Partner = Depends(get_partner),
    db: Session = Depends(get_db),
):
    return partner_service.query_user_reputation(db, partner, user_id)


@router.get("/users/lookup", response_model=PartnerReputationOut)
def lookup_user(
    email: str = Query(...),
    partner: Partner = Depends(get_partner),
    db: Session = Depends(get_db),
):
    return partner_service.query_user_lookup(db, partner, email)


@router.get("/users/search")
def search_users(
    district: str | None = Query(default=None),
    min_score: int = Query(default=0, ge=0),
    page: int = Query(default=1, ge=1),
    size: int = Query(default=20, ge=1, le=100),
    partner: Partner = Depends(get_partner),
    db: Session = Depends(get_db),
):
    return partner_service.search_users(
        db,
        partner,
        district=district,
        min_score=min_score,
        page=page,
        size=size,
    )
