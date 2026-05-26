from typing import Annotated

from fastapi import APIRouter, Depends, Form, Query, UploadFile, File
from sqlalchemy.orm import Session

from app.auth.deps import get_current_user, get_optional_user
from app.database.session import get_db
from app.models.enums import PostStatus, PostType
from app.models.user import User
from app.repositories import post_repo, reputation_repo
from app.schemas.post import (
    CommentCreate,
    CommentOut,
    JoinOut,
    PostCreateForm,
    PostOut,
    PostStatusUpdate,
    SupportOut,
)
from app.schemas.user import AuthorOut
from app.services import post_service, reputation_service
from app.utils.images import save_image
from app.utils.pagination import Page

router = APIRouter()


def _author_out(user: User, score: int) -> AuthorOut:
    lv = reputation_service.level_for(score)
    return AuthorOut(
        id=user.id,
        name=user.name,
        avatar_url=user.avatar_url,
        reputation_points=score,
        level=lv["name"],
    )


def _build_post_out(
    db: Session,
    post,
    scores: dict[int, int],
    current_user: User | None = None,
) -> PostOut:
    score = scores.get(post.author_id, 0)
    participant_count = post_repo.count_participants(db, post.id)
    is_participant = False
    has_supported = False
    if current_user:
        is_participant = post_repo.get_participation(db, current_user.id, post.id) is not None
    return PostOut(
        id=post.id,
        type=post.type,
        title=post.title,
        description=post.description,
        image_url=post.image_url,
        district=post.district,
        location=post.location,
        status=post.status,
        support_count=post.support_count,
        participant_count=participant_count,
        created_at=post.created_at,
        author=_author_out(post.author, score),
        is_participant=is_participant,
        has_supported=has_supported,
    )


@router.get("", response_model=Page[PostOut])
def list_posts(
    type: PostType | None = Query(default=None),
    district: str | None = Query(default=None),
    status: PostStatus | None = Query(default=None),
    page: int = Query(default=1, ge=1),
    size: int = Query(default=20, ge=1, le=50),
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    posts, total = post_repo.list_posts(db, type=type, district=district, status=status, page=page, size=size)
    author_ids = list({p.author_id for p in posts})
    scores = reputation_service.get_scores_batch(db, author_ids)
    items = [_build_post_out(db, p, scores, current_user) for p in posts]
    return Page(items=items, page=page, size=size, total=total)


@router.post("", response_model=PostOut, status_code=201)
async def create_post(
    type: Annotated[PostType, Form()],
    title: Annotated[str, Form()],
    description: Annotated[str, Form()],
    district: Annotated[str, Form()],
    location: Annotated[str | None, Form()] = None,
    image: UploadFile | None = File(default=None),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    PostCreateForm(type=type, title=title, description=description, district=district, location=location)

    image_url = None
    if image and image.filename:
        image_url = await save_image(image)

    post = post_service.create_post(
        db,
        author=user,
        type=type,
        title=title,
        description=description,
        district=district,
        location=location,
        image_url=image_url,
    )
    scores = {user.id: reputation_service.get_score(db, user.id)}
    return _build_post_out(db, post, scores, user)


@router.get("/{post_id}", response_model=PostOut)
def get_post(
    post_id: int,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    from app.core.errors import NotFound
    post = post_repo.get_by_id(db, post_id)
    if not post:
        raise NotFound("Publicación no encontrada")
    scores = reputation_service.get_scores_batch(db, [post.author_id])
    return _build_post_out(db, post, scores, current_user)


@router.post("/{post_id}/join", response_model=JoinOut)
def join_post(
    post_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    return post_service.join_post(db, user=user, post_id=post_id)


@router.post("/{post_id}/support", response_model=SupportOut)
def support_post(
    post_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    return post_service.support_post(db, user=user, post_id=post_id)


@router.post("/{post_id}/comments", response_model=CommentOut, status_code=201)
def add_comment(
    post_id: int,
    body: CommentCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    comment = post_service.add_comment(db, user=user, post_id=post_id, body=body.body)
    score = reputation_service.get_score(db, user.id)
    return CommentOut(
        id=comment.id,
        body=comment.body,
        author=_author_out(user, score),
        created_at=comment.created_at,
    )


@router.get("/{post_id}/comments", response_model=Page[CommentOut])
def list_comments(
    post_id: int,
    page: int = Query(default=1, ge=1),
    size: int = Query(default=50, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    from app.core.errors import NotFound
    post = post_repo.get_by_id(db, post_id)
    if not post:
        raise NotFound("Publicación no encontrada")
    comments, total = post_repo.list_comments(db, post_id=post_id, page=page, size=size)
    author_ids = [c.author_id for c in comments]
    scores = reputation_service.get_scores_batch(db, author_ids)
    items = [
        CommentOut(
            id=c.id,
            body=c.body,
            author=_author_out(c.author, scores.get(c.author_id, 0)),
            created_at=c.created_at,
        )
        for c in comments
    ]
    return Page(items=items, page=page, size=size, total=total)


@router.patch("/{post_id}/status", response_model=PostOut)
def update_status(
    post_id: int,
    body: PostStatusUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    post = post_service.update_status(db, actor=user, post_id=post_id, new_status=body.status)
    scores = reputation_service.get_scores_batch(db, [post.author_id])
    return _build_post_out(db, post, scores, user)
