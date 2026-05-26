from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth.deps import get_current_user
from app.database.session import get_db
from app.models.user import User
from app.schemas.opportunity import ClaimOut, OpportunityOut
from app.services import opportunity_service

router = APIRouter()


@router.get("", response_model=list[OpportunityOut])
def list_opportunities(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    return opportunity_service.list_for(db, user=user)


@router.post("/{opportunity_id}/claim", response_model=ClaimOut)
def claim_opportunity(
    opportunity_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    unlock = opportunity_service.claim(db, user=user, opportunity_id=opportunity_id)
    return ClaimOut(
        status="claimed",
        claimed_at=unlock.claimed_at,
        opportunity_id=unlock.opportunity_id,
    )
