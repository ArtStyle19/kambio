from fastapi import Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.auth.deps import get_current_user, require_role
from app.database.session import get_db
from app.models.enums import UserRole
from app.models.opportunity import OpportunityUnlock
from app.models.post import Post
from app.models.proposal import Proposal, Vote
from app.models.user import User
from app.schemas.admin import ActivityItem, AdminStatsOut

from fastapi import APIRouter

router = APIRouter()


@router.get("/stats", response_model=AdminStatsOut)
def admin_stats(
    _mod: User = Depends(require_role(UserRole.MODERATOR)),
    db: Session = Depends(get_db),
) -> AdminStatsOut:
    total_users = db.query(func.count(User.id)).scalar() or 0
    total_posts = db.query(func.count(Post.id)).scalar() or 0
    total_proposals = db.query(func.count(Proposal.id)).scalar() or 0
    total_votes = db.query(func.count(Vote.id)).scalar() or 0
    total_claims = db.query(func.count(OpportunityUnlock.id)).scalar() or 0

    post_type_rows = (
        db.query(Post.type, func.count(Post.id))
        .group_by(Post.type)
        .all()
    )
    posts_by_type = {row[0].value if hasattr(row[0], "value") else row[0]: row[1] for row in post_type_rows}

    district_rows = (
        db.query(User.district, func.count(User.id))
        .group_by(User.district)
        .all()
    )
    users_by_district = {row[0]: row[1] for row in district_rows}

    recent_posts = (
        db.query(Post)
        .order_by(Post.created_at.desc())
        .limit(10)
        .all()
    )
    recent_activity: list[ActivityItem] = []
    for p in recent_posts:
        author_name = p.author.name if p.author else "Desconocido"
        recent_activity.append(
            ActivityItem(
                type="post",
                title=p.title,
                user_name=author_name,
                created_at=p.created_at.isoformat() if p.created_at else "",
            )
        )

    return AdminStatsOut(
        total_users=total_users,
        total_posts=total_posts,
        total_proposals=total_proposals,
        total_votes=total_votes,
        total_opportunities_claimed=total_claims,
        posts_by_type=posts_by_type,
        users_by_district=users_by_district,
        recent_activity=recent_activity,
    )
