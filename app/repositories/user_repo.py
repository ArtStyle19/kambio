from sqlalchemy.orm import Session

from app.models.user import User


def get_by_id(db: Session, user_id: int) -> User | None:
    return db.get(User, user_id)


def get_by_email(db: Session, email: str) -> User | None:
    return db.query(User).filter(User.email == email.lower()).first()


def create(db: Session, *, email: str, password_hash: str, name: str, district: str) -> User:
    user = User(
        email=email.lower(),
        password_hash=password_hash,
        name=name,
        district=district,
    )
    db.add(user)
    db.flush()
    return user
