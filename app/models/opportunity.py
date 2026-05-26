from __future__ import annotations

from datetime import datetime

from sqlalchemy import DateTime, Enum as SAEnum, ForeignKey, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base
from app.models.enums import OpportunityType


class Opportunity(Base):
    __tablename__ = "opportunities"

    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str] = mapped_column(String(160))
    description: Mapped[str] = mapped_column(Text)
    type: Mapped[OpportunityType] = mapped_column(SAEnum(OpportunityType))
    min_reputation: Mapped[int] = mapped_column(Integer, default=0)
    slots: Mapped[int] = mapped_column(Integer, default=10)
    image_url: Mapped[str | None] = mapped_column(String(255), default=None)
    provider: Mapped[str] = mapped_column(String(120), default="Municipalidad demo")
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    unlocks: Mapped[list[OpportunityUnlock]] = relationship(
        back_populates="opportunity", cascade="all, delete-orphan"
    )


class OpportunityUnlock(Base):
    __tablename__ = "opportunity_unlocks"
    __table_args__ = (UniqueConstraint("user_id", "opportunity_id", name="uq_user_opportunity"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    opportunity_id: Mapped[int] = mapped_column(ForeignKey("opportunities.id"), index=True)
    claimed_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    user: Mapped[User] = relationship(back_populates="unlocks")
    opportunity: Mapped[Opportunity] = relationship(back_populates="unlocks")


from app.models.user import User  # noqa: E402
