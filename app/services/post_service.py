from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.errors import Conflict, DomainError, Forbidden, NotFound
from app.models.enums import PostStatus, PostType, ReputationAction
from app.models.post import Post
from app.models.user import User
from app.repositories import post_repo, reputation_repo
from app.services import badge_service, reputation_service


def create_post(
    db: Session,
    *,
    author: User,
    type: PostType,
    title: str,
    description: str,
    district: str,
    location: str | None = None,
    image_url: str | None = None,
) -> Post:
    post = post_repo.create(
        db,
        author_id=author.id,
        type=type,
        title=title,
        description=description,
        district=district,
        location=location,
        image_url=image_url,
    )
    action = (
        ReputationAction.CREATE_INITIATIVE
        if type in (PostType.INITIATIVE, PostType.VOLUNTEER)
        else ReputationAction.CREATE_PROBLEM
    )
    reputation_service.add_event(db, user_id=author.id, action=action, ref_type="post", ref_id=post.id)
    badge_service.evaluate_badges(db, author.id)
    return post


def join_post(db: Session, *, user: User, post_id: int) -> dict:
    post = post_repo.get_by_id(db, post_id)
    if not post:
        raise NotFound("Publicación no encontrada")
    if post.type == PostType.PROBLEM:
        raise DomainError("Solo puedes unirte a iniciativas o voluntariados")
    if post.status == PostStatus.DONE:
        raise DomainError("Esta actividad ya está completada")

    existing = post_repo.get_participation(db, user.id, post_id)
    if existing:
        count = post_repo.count_participants(db, post_id)
        return {"participant_count": count, "is_participant": True}

    try:
        post_repo.create_participation(db, user.id, post_id)
    except IntegrityError:
        db.rollback()
        count = post_repo.count_participants(db, post_id)
        return {"participant_count": count, "is_participant": True}

    reputation_service.add_event(
        db, user_id=user.id, action=ReputationAction.JOIN_INITIATIVE, ref_type="post", ref_id=post_id
    )
    if post.author_id != user.id:
        reputation_service.add_event(
            db, user_id=post.author_id, action=ReputationAction.RECEIVE_SUPPORT, ref_type="post", ref_id=post_id
        )
        badge_service.evaluate_badges(db, post.author_id)
    badge_service.evaluate_badges(db, user.id)

    count = post_repo.count_participants(db, post_id)
    return {"participant_count": count, "is_participant": True}


def support_post(db: Session, *, user: User, post_id: int) -> dict:
    post = post_repo.get_by_id(db, post_id)
    if not post:
        raise NotFound("Publicación no encontrada")

    reputation_service.add_event(
        db, user_id=user.id, action=ReputationAction.COMMENT, ref_type="post", ref_id=post_id
    )
    if post.author_id != user.id:
        reputation_service.add_event(
            db, user_id=post.author_id, action=ReputationAction.RECEIVE_SUPPORT, ref_type="post", ref_id=post_id
        )
        badge_service.evaluate_badges(db, post.author_id)
    badge_service.evaluate_badges(db, user.id)

    post.support_count = (post.support_count or 0) + 1
    db.flush()
    return {"support_count": post.support_count, "has_supported": True}


def add_comment(db: Session, *, user: User, post_id: int, body: str) -> object:
    post = post_repo.get_by_id(db, post_id)
    if not post:
        raise NotFound("Publicación no encontrada")
    comment = post_repo.create_comment(db, post_id=post_id, author_id=user.id, body=body)
    reputation_service.add_event(
        db, user_id=user.id, action=ReputationAction.COMMENT, ref_type="comment", ref_id=comment.id
    )
    badge_service.evaluate_badges(db, user.id)
    return comment


def update_status(db: Session, *, actor: User, post_id: int, new_status: PostStatus) -> Post:
    from app.models.enums import UserRole

    post = post_repo.get_by_id(db, post_id)
    if not post:
        raise NotFound("Publicación no encontrada")

    is_owner = post.author_id == actor.id
    is_mod = actor.role == UserRole.MODERATOR

    if not is_owner and not is_mod:
        raise Forbidden("No tienes permiso para cambiar el estado de esta publicación")

    status_flow = {
        PostStatus.OPEN: [PostStatus.IN_PROGRESS, PostStatus.DONE],
        PostStatus.IN_PROGRESS: [PostStatus.DONE],
        PostStatus.DONE: [],
    }
    if new_status not in status_flow.get(post.status, []):
        raise DomainError(f"No se puede cambiar de {post.status.value} a {new_status.value}")

    if new_status == PostStatus.DONE and not is_mod:
        raise Forbidden("Solo un moderador puede marcar como completada")

    post.status = new_status
    db.flush()

    if new_status == PostStatus.DONE:
        reputation_service.add_event(
            db,
            user_id=post.author_id,
            action=ReputationAction.COMPLETE_ACTIVITY,
            ref_type="post",
            ref_id=post.id,
        )
        badge_service.evaluate_badges(db, post.author_id)
        confirmed = post_repo.get_confirmed_participants(db, post.id)
        for participation in confirmed:
            if participation.user_id != post.author_id:
                reputation_service.add_event(
                    db,
                    user_id=participation.user_id,
                    action=ReputationAction.COMPLETE_ACTIVITY,
                    override_points=10,
                    ref_type="post",
                    ref_id=post.id,
                )
                badge_service.evaluate_badges(db, participation.user_id)

    return post
