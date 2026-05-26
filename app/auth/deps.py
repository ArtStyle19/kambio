from fastapi import Depends, Header
from sqlalchemy.orm import Session

from app.core.errors import Forbidden, Unauthorized
from app.core.security import decode_token
from app.database.session import get_db
from app.models.enums import UserRole
from app.models.partner import Partner
from app.models.user import User
from app.services import partner_service


def get_current_user(
    authorization: str | None = Header(default=None),
    db: Session = Depends(get_db),
) -> User:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise Unauthorized("Token de autenticación requerido")
    token = authorization.split(" ", 1)[1].strip()
    payload = decode_token(token)
    user_id = int(payload["sub"])
    user = db.get(User, user_id)
    if not user:
        raise Unauthorized("Usuario no encontrado")
    return user


def get_optional_user(
    authorization: str | None = Header(default=None),
    db: Session = Depends(get_db),
) -> User | None:
    if not authorization or not authorization.lower().startswith("bearer "):
        return None
    try:
        token = authorization.split(" ", 1)[1].strip()
        payload = decode_token(token)
        user_id = int(payload["sub"])
        return db.get(User, user_id)
    except Exception:
        return None


def require_role(*roles: UserRole):
    def dep(user: User = Depends(get_current_user)) -> User:
        if user.role not in roles:
            raise Forbidden("No tienes el rol necesario para esta acción")
        return user
    return dep


def get_partner(
    api_key: str | None = Header(default=None, alias="X-API-Key"),
    db: Session = Depends(get_db),
) -> Partner:
    if not api_key:
        raise Unauthorized("API key requerida")
    return partner_service.authenticate_partner(db, api_key)
