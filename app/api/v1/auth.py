from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.auth.deps import get_current_user
from app.database.session import get_db
from app.models.user import User
from app.repositories import partner_repo, reputation_repo
from app.schemas.auth import AuthOut, LoginPayload, RegisterPayload
from app.schemas.partner import PrivacyUpdate
from app.schemas.user import BadgeOut, ReputationSummary, UserMeOut
from app.services import auth_service, reputation_service

router = APIRouter()


def _build_me(db: Session, user: User) -> UserMeOut:
    points = reputation_service.get_score(db, user.id)
    lv = reputation_service.level_for(points)
    user_badges = reputation_repo.get_user_badges(db, user.id)
    badges_out = [
        BadgeOut(
            code=ub.badge.code,
            name=ub.badge.name,
            icon=ub.badge.icon,
            description=ub.badge.description,
            awarded_at=ub.awarded_at,
        )
        for ub in user_badges
    ]
    return UserMeOut(
        id=user.id,
        email=user.email,
        name=user.name,
        district=user.district,
        role=user.role,
        avatar_url=user.avatar_url,
        bio=user.bio,
        is_public=user.is_public,
        reputation=ReputationSummary(
            points=points,
            level=lv["name"],
            next_level_at=lv["next_level_at"],
            progress_to_next=lv["progress_to_next"],
        ),
        badges=badges_out,
    )


@router.post("/register", response_model=AuthOut, status_code=201)
def register(payload: RegisterPayload, db: Session = Depends(get_db)):
    user, token = auth_service.register(db, payload)
    from app.schemas.user import UserBasicOut
    return AuthOut(
        access_token=token,
        user=UserBasicOut(id=user.id, name=user.name, role=user.role, district=user.district),
    )


@router.post("/login", response_model=AuthOut)
def login(payload: LoginPayload, db: Session = Depends(get_db)):
    user, token = auth_service.login(db, payload)
    from app.schemas.user import UserBasicOut
    return AuthOut(
        access_token=token,
        user=UserBasicOut(id=user.id, name=user.name, role=user.role, district=user.district),
    )


@router.get("/me", response_model=UserMeOut)
def me(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return _build_me(db, user)


@router.patch("/me/privacy")
def update_privacy(
    payload: PrivacyUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    user.is_public = payload.is_public
    db.flush()
    return {"is_public": user.is_public}


@router.get("/me/access-log")
def get_access_log(
    page: int = Query(default=1, ge=1),
    size: int = Query(default=20, ge=1, le=100),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    items, total = partner_repo.get_access_log_for_user(
        db, user_id=user.id, page=page, size=size
    )
    return {"items": items, "total": total, "page": page, "size": size}
