from __future__ import annotations

from datetime import datetime

from sqlalchemy import Boolean, DateTime, Enum as SAEnum, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base
from app.models.enums import UserRole


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(String(255))
    name: Mapped[str] = mapped_column(String(120))
    district: Mapped[str] = mapped_column(String(80), index=True)
    avatar_url: Mapped[str | None] = mapped_column(String(255), default=None)
    bio: Mapped[str | None] = mapped_column(String(500), default=None)
    role: Mapped[UserRole] = mapped_column(SAEnum(UserRole), default=UserRole.USER)
    is_public: Mapped[bool] = mapped_column(Boolean, default=True, server_default="1")
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    posts: Mapped[list[Post]] = relationship(back_populates="author", cascade="all, delete-orphan")
    participations: Mapped[list[Participation]] = relationship(back_populates="user", cascade="all, delete-orphan")
    comments: Mapped[list[Comment]] = relationship(back_populates="author", cascade="all, delete-orphan")
    reputation_events: Mapped[list[ReputationEvent]] = relationship(back_populates="user", cascade="all, delete-orphan")
    badges: Mapped[list[UserBadge]] = relationship(back_populates="user", cascade="all, delete-orphan")
    votes: Mapped[list[Vote]] = relationship(back_populates="user", cascade="all, delete-orphan")
    unlocks: Mapped[list[OpportunityUnlock]] = relationship(back_populates="user", cascade="all, delete-orphan")


from app.models.post import Comment, Participation, Post  # noqa: E402
from app.models.proposal import Vote  # noqa: E402
from app.models.reputation import ReputationEvent, UserBadge  # noqa: E402
from app.models.opportunity import OpportunityUnlock  # noqa: E402
