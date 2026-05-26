from datetime import datetime

from pydantic import BaseModel, ConfigDict

from app.models.enums import UserRole


class UserBasicOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    role: UserRole
    district: str
    avatar_url: str | None = None


class AuthorOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    avatar_url: str | None = None
    reputation_points: int = 0
    level: str = "Semilla"


class ReputationSummary(BaseModel):
    points: int
    level: str
    next_level_at: int | None
    progress_to_next: float


class BadgeOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    code: str
    name: str
    icon: str
    description: str
    awarded_at: datetime | None = None


class UserMeOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: str
    name: str
    district: str
    role: UserRole
    avatar_url: str | None = None
    bio: str | None = None
    is_public: bool = True
    reputation: ReputationSummary
    badges: list[BadgeOut] = []


class UserPublicOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    district: str
    avatar_url: str | None = None
    bio: str | None = None
    reputation: ReputationSummary
    badges: list[BadgeOut] = []
