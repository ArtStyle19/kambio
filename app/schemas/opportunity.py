from datetime import datetime

from pydantic import BaseModel

from app.models.enums import OpportunityType


class OpportunityOut(BaseModel):
    id: int
    title: str
    description: str
    type: OpportunityType
    min_reputation: int
    slots: int
    slots_left: int
    provider: str
    image_url: str | None = None
    status: str  # unlocked | locked | claimed
    reason: str | None = None


class ClaimOut(BaseModel):
    status: str = "claimed"
    claimed_at: datetime
    opportunity_id: int
