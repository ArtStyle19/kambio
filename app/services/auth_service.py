from sqlalchemy.orm import Session

from app.core.errors import Conflict, Unauthorized
from app.core.security import create_access_token, hash_password, verify_password
from app.models.user import User
from app.repositories import user_repo
from app.schemas.auth import LoginPayload, RegisterPayload


def register(db: Session, payload: RegisterPayload) -> tuple[User, str]:
    if user_repo.get_by_email(db, payload.email):
        raise Conflict("Este email ya está registrado")
    pw_hash = hash_password(payload.password)
    user = user_repo.create(
        db,
        email=payload.email,
        password_hash=pw_hash,
        name=payload.name,
        district=payload.district,
    )
    token = create_access_token(sub=str(user.id), role=user.role.value)
    return user, token


def login(db: Session, payload: LoginPayload) -> tuple[User, str]:
    user = user_repo.get_by_email(db, payload.email)
    if not user or not verify_password(payload.password, user.password_hash):
        raise Unauthorized("Email o contraseña incorrectos")
    token = create_access_token(sub=str(user.id), role=user.role.value)
    return user, token
