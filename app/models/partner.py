from __future__ import annotations

from datetime import datetime

from sqlalchemy import Boolean, DateTime, Enum as SAEnum, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base
from app.models.enums import PartnerTier


class Partner(Base):
    __tablename__ = "partners"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(120), unique=True)
    slug: Mapped[str] = mapped_column(String(60), unique=True, index=True)
    api_key_hash: Mapped[str] = mapped_column(String(128), unique=True, index=True)
    contact_email: Mapped[str] = mapped_column(String(255))
    tier: Mapped[PartnerTier] = mapped_column(SAEnum(PartnerTier))
    description: Mapped[str | None] = mapped_column(String(500), default=None)
    logo_url: Mapped[str | None] = mapped_column(String(255), default=None)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    query_logs: Mapped[list[PartnerQueryLog]] = relationship(
        back_populates="partner", cascade="all, delete-orphan"
    )


class PartnerQueryLog(Base):
    """Auditoría inmutable. Cada query de un partner queda registrada — el usuario consultado puede ver el historial."""

    __tablename__ = "partner_query_logs"

    id: Mapped[int] = mapped_column(primary_key=True)
    partner_id: Mapped[int] = mapped_column(ForeignKey("partners.id"), index=True)
    user_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"), index=True, default=None)
    endpoint: Mapped[str] = mapped_column(String(80))
    query_params: Mapped[str | None] = mapped_column(String(255), default=None)
    result_status: Mapped[str] = mapped_column(String(20), default="ok")  # ok | not_found | private
    queried_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, index=True)

    partner: Mapped[Partner] = relationship(back_populates="query_logs")
