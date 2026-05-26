from __future__ import annotations

from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base


class Proposal(Base):
    __tablename__ = "proposals"

    id: Mapped[int] = mapped_column(primary_key=True)
    author_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    title: Mapped[str] = mapped_column(String(200))
    description: Mapped[str] = mapped_column(Text)
    district: Mapped[str] = mapped_column(String(80), index=True)
    deadline: Mapped[datetime] = mapped_column(DateTime, index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    options: Mapped[list[ProposalOption]] = relationship(
        back_populates="proposal", cascade="all, delete-orphan", order_by="ProposalOption.order"
    )
    votes: Mapped[list[Vote]] = relationship(back_populates="proposal", cascade="all, delete-orphan")
    comments: Mapped[list[Comment]] = relationship(
        back_populates="proposal",
        foreign_keys="Comment.proposal_id",
        cascade="all, delete-orphan",
    )
    author: Mapped[User] = relationship()


class ProposalOption(Base):
    __tablename__ = "proposal_options"

    id: Mapped[int] = mapped_column(primary_key=True)
    proposal_id: Mapped[int] = mapped_column(ForeignKey("proposals.id"), index=True)
    text: Mapped[str] = mapped_column(String(200))
    order: Mapped[int] = mapped_column(Integer, default=0)

    proposal: Mapped[Proposal] = relationship(back_populates="options")
    votes: Mapped[list[Vote]] = relationship(back_populates="option", cascade="all, delete-orphan")


class Vote(Base):
    __tablename__ = "votes"
    __table_args__ = (UniqueConstraint("user_id", "proposal_id", name="uq_user_proposal"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    proposal_id: Mapped[int] = mapped_column(ForeignKey("proposals.id"), index=True)
    option_id: Mapped[int] = mapped_column(ForeignKey("proposal_options.id"), index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    user: Mapped[User] = relationship(back_populates="votes")
    proposal: Mapped[Proposal] = relationship(back_populates="votes")
    option: Mapped[ProposalOption] = relationship(back_populates="votes")


from app.models.user import User  # noqa: E402
from app.models.post import Comment  # noqa: E402
