from sqlalchemy.orm import Session

from app.models.post import Comment, Participation, Post
from app.models.enums import PostType, PostStatus


def get_by_id(db: Session, post_id: int) -> Post | None:
    return db.get(Post, post_id)


def list_posts(
    db: Session,
    *,
    type: PostType | None = None,
    district: str | None = None,
    status: PostStatus | None = None,
    page: int = 1,
    size: int = 20,
) -> tuple[list[Post], int]:
    q = db.query(Post)
    if type is not None:
        q = q.filter(Post.type == type)
    if district:
        q = q.filter(Post.district == district)
    if status is not None:
        q = q.filter(Post.status == status)
    total = q.count()
    posts = q.order_by(Post.created_at.desc()).offset((page - 1) * size).limit(size).all()
    return posts, total


def create(
    db: Session,
    *,
    author_id: int,
    type: PostType,
    title: str,
    description: str,
    district: str,
    location: str | None = None,
    image_url: str | None = None,
) -> Post:
    post = Post(
        author_id=author_id,
        type=type,
        title=title,
        description=description,
        district=district,
        location=location,
        image_url=image_url,
    )
    db.add(post)
    db.flush()
    return post


def get_participation(db: Session, user_id: int, post_id: int) -> Participation | None:
    return (
        db.query(Participation)
        .filter(Participation.user_id == user_id, Participation.post_id == post_id)
        .first()
    )


def create_participation(db: Session, user_id: int, post_id: int) -> Participation:
    p = Participation(user_id=user_id, post_id=post_id)
    db.add(p)
    db.flush()
    return p


def count_participants(db: Session, post_id: int) -> int:
    return db.query(Participation).filter(Participation.post_id == post_id).count()


def get_confirmed_participants(db: Session, post_id: int) -> list[Participation]:
    return (
        db.query(Participation)
        .filter(Participation.post_id == post_id, Participation.confirmed == True)  # noqa: E712
        .all()
    )


def create_comment(db: Session, *, post_id: int, author_id: int, body: str) -> Comment:
    c = Comment(post_id=post_id, author_id=author_id, body=body)
    db.add(c)
    db.flush()
    return c


def list_comments(db: Session, *, post_id: int, page: int = 1, size: int = 50) -> tuple[list[Comment], int]:
    q = db.query(Comment).filter(Comment.post_id == post_id)
    total = q.count()
    items = q.order_by(Comment.created_at.asc()).offset((page - 1) * size).limit(size).all()
    return items, total
