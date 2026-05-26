from datetime import datetime

from pydantic import BaseModel, ConfigDict

from app.models.enums import PartnerTier


class PartnerBadgeOut(BaseModel):
    code: str
    name: str
    icon: str


class PartnerOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    slug: str
    tier: PartnerTier
    contact_email: str
    description: str | None = None
    logo_url: str | None = None


class PartnerReputationOut(BaseModel):
    user_id: int
    name: str
    district: str
    points: int
    level: str
    badges: list[PartnerBadgeOut] = []


class AccessLogEntry(BaseModel):
    partner_name: str
    partner_tier: str
    endpoint: str
    result_status: str
    queried_at: datetime


class PrivacyUpdate(BaseModel):
    is_public: bool
