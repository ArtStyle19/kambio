# 04 — Authentication & Authorization

Esquema: **email + password con JWT bearer**. Sin OAuth, sin email verification, sin refresh tokens. Suficiente para MVP y demostrable en 3 minutos.

## Flujo

```
register
  └─► hash bcrypt           ─► users.password_hash
  └─► create_access_token   ─► JWT en response

login
  └─► verify_password
  └─► create_access_token   ─► JWT en response

cualquier ruta protegida
  └─► header Authorization: Bearer <jwt>
  └─► get_current_user dep  ─► decode + cargar User de DB
```

JWT con **HS256** y `SECRET_KEY` del `.env`. Vida del token: **7 días**. No hay refresh — al expirar, el FE redirige a login. Para hackathon esto es honestamente suficiente y deja la UI sin loops de refresh.

## Variables de entorno

`.env.example`:
```
DATABASE_URL=sqlite:///./app.db
SECRET_KEY=change-me-please-use-openssl-rand-hex-32
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=10080      # 7 días
CORS_ORIGINS=http://localhost:3000
ENV=dev
LOG_LEVEL=INFO
```

`SECRET_KEY` se genera con `openssl rand -hex 32`. En el README dejarlo claro: si el dev no lo cambia, los tokens son adivinables.

## `core/config.py`

```python
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    DATABASE_URL: str = "sqlite:///./app.db"
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 10080
    CORS_ORIGINS: list[str] = ["http://localhost:3000"]
    ENV: str = "dev"
    LOG_LEVEL: str = "INFO"

    class Config:
        env_file = ".env"

settings = Settings()
```

## `core/security.py`

```python
from datetime import datetime, timedelta, timezone
from jose import jwt, JWTError
from passlib.context import CryptContext
from app.core.config import settings

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def hash_password(plain: str) -> str:
    return pwd_context.hash(plain)

def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)

def create_access_token(sub: str, role: str) -> str:
    now = datetime.now(timezone.utc)
    exp = now + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    payload = {"sub": sub, "role": role, "iat": int(now.timestamp()), "exp": int(exp.timestamp())}
    return jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.ALGORITHM)

def decode_token(token: str) -> dict:
    try:
        return jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
    except JWTError as e:
        from app.core.errors import Forbidden
        raise Forbidden("invalid_token") from e
```

## `auth/deps.py`

```python
from fastapi import Depends, Header
from sqlalchemy.orm import Session
from app.core.security import decode_token
from app.core.errors import Forbidden, NotFound
from app.database.session import get_db
from app.models.user import User
from app.models.enums import UserRole

def get_current_user(
    authorization: str | None = Header(default=None),
    db: Session = Depends(get_db),
) -> User:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise Forbidden("missing_token")
    token = authorization.split(" ", 1)[1].strip()
    payload = decode_token(token)
    user_id = int(payload["sub"])
    user = db.get(User, user_id)
    if not user:
        raise NotFound("user_not_found")
    return user

def require_role(*roles: UserRole):
    def dep(user: User = Depends(get_current_user)) -> User:
        if user.role not in roles:
            raise Forbidden("insufficient_role")
        return user
    return dep
```

Uso en routers:

```python
@router.patch("/{post_id}/status")
def update_status(
    post_id: int,
    body: PostStatusUpdate,
    user: User = Depends(require_role(UserRole.MODERATOR, UserRole.USER)),
    db: Session = Depends(get_db),
):
    return post_service.update_status(db, post_id, body.status, actor=user)
```

## `services/auth_service.py` (resumen)

- `register(db, payload) -> (user, token)`:
  - normalizar email a lower.
  - validar email único → `Conflict("email_taken")`.
  - validar password ≥ 8 chars.
  - hash + insert + commit.
  - emitir token con `sub=str(user.id)`, `role=user.role.value`.
- `login(db, payload) -> (user, token)`:
  - cargar user por email.
  - `verify_password` — si falla, `Forbidden("invalid_credentials")` con mensaje genérico (no revelar si el email existe).
  - emitir token.

## Validaciones Pydantic

```python
# schemas/auth.py
from pydantic import BaseModel, EmailStr, Field

class RegisterPayload(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=64)
    name: str = Field(min_length=2, max_length=120)
    district: str = Field(min_length=2, max_length=80)

class LoginPayload(BaseModel):
    email: EmailStr
    password: str
```

## Roles y autorización

Solo dos roles en MVP:

| Rol         | Permisos clave                                              |
|---          |---                                                          |
| `USER`      | Crear posts, participar, votar, comentar, reclamar oportunidades, cambiar status de **sus** posts a IN_PROGRESS/DONE |
| `MODERATOR` | Todo lo de USER + cambiar status de **cualquier** post a DONE (válido para reputación) |

Reglas de autorización implementadas en services (no en routers):

```python
# services/post_service.py
def update_status(db, post_id, new_status, actor: User) -> Post:
    post = db.get(Post, post_id) or raise_(NotFound("post_not_found"))
    is_owner = post.author_id == actor.id
    is_mod = actor.role == UserRole.MODERATOR
    if new_status == PostStatus.DONE and not is_mod:
        raise Forbidden("only_moderator_can_complete")
    if not is_owner and not is_mod:
        raise Forbidden("not_authorized")
    # ... transición + side effect reputación
```

Razón: las reglas de negocio cambian; mantenerlas en services las hace testables sin el stack HTTP.

## Seguridad — checklist mínimo MVP

- [x] Bcrypt con `passlib`, cost por defecto.
- [x] JWT con `python-jose`, HS256 (no `none`).
- [x] `SECRET_KEY` fuera de código fuente, en `.env` y `.env.example` sin valor real.
- [x] CORS restringido a `localhost:3000` en dev.
- [x] Pydantic valida todos los inputs (tipos, longitudes, formato email).
- [x] Constraints UNIQUE en DB para email, votos, participaciones, claims — defensa en profundidad.
- [x] Mensajes de error genéricos en login (no decir "usuario no existe" vs "password incorrecto").
- [x] Tamaño máximo de archivo en uploads (5 MB).
- [x] Whitelist de extensiones de imagen (`.jpg .jpeg .png .webp`).
- [x] Static files servidos solo desde `static/`, sin path traversal (FastAPI lo maneja).

## Qué NO hacer en hackathon

Anti-features que arruinan el tiempo y no aportan al pitch:

- ❌ Refresh tokens / rotación.
- ❌ Email verification, recuperar contraseña.
- ❌ OAuth Google/Facebook.
- ❌ 2FA.
- ❌ Rate limiting por usuario (basta un middleware genérico si sobra tiempo).
- ❌ Blacklist de tokens revocados (Redis).
- ❌ Auditoría avanzada de sesiones.
- ❌ RBAC complejo (más de 2 roles).

Todas estas son la respuesta correcta cuando el jurado pregunte por escalabilidad: *"Diseñado para añadirse sin tocar el dominio. La pieza crítica — auditoría de reputación — ya existe."*

## Testing manual (smoke)

Al final del B1 del roadmap, debe pasar este script en bash:

```bash
# register
TOKEN=$(curl -s -X POST localhost:8000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"a@a.com","password":"demo1234","name":"A","district":"Comas"}' \
  | jq -r .access_token)

# /me
curl -s localhost:8000/api/v1/auth/me -H "Authorization: Bearer $TOKEN" | jq

# acceso sin token
curl -s -o /dev/null -w "%{http_code}\n" localhost:8000/api/v1/auth/me
# debe retornar 403
```
