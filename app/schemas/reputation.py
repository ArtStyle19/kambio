from datetime import datetime

from pydantic import BaseModel

from app.models.enums import ReputationAction
from app.schemas.user import BadgeOut, ReputationSummary


class ReputationEventOut(BaseModel):
    action: ReputationAction
    points: int
    ref_type: str | None = None
    ref_id: int | None = None
    ref_title: str | None = None
    created_at: datetime


class ReputationMeOut(BaseModel):
    points: int
    level: str
    next_level_at: int | None
    progress_to_next: float
    badges: list[BadgeOut] = []
    history: list[ReputationEventOut] = []


class LeaderboardEntry(BaseModel):
    rank: int
    user_id: int
    name: str
    district: str
    avatar_url: str | None = None
    points: int
    level: str


class LeaderboardOut(BaseModel):
    items: list[LeaderboardEntry]
    period: str
    district: str | None = None
