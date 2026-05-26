# 01 — Arquitectura Backend

## Capas y dependencias

Arquitectura limpia en 4 capas. **Las dependencias apuntan hacia adentro**: la capa de API depende de services, services dependen de repositories, repositories dependen de models. Nada del dominio depende de FastAPI.

```
┌────────────────────────────────────────────────────────────┐
│  api/v1/  routers FastAPI (HTTP, validación Pydantic)      │
│      │                                                      │
│      ▼                                                      │
│  services/  lógica de negocio (reglas, side effects)        │
│      │                                                      │
│      ▼                                                      │
│  repositories/  acceso a DB (queries reutilizables)         │
│      │                                                      │
│      ▼                                                      │
│  models/  SQLAlchemy ORM (entidades + relaciones)           │
└────────────────────────────────────────────────────────────┘
                   │  apoyado lateralmente por:
                   ├── core/      (config, security primitives)
                   ├── auth/      (deps FastAPI: get_current_user)
                   ├── schemas/   (Pydantic Request/Response)
                   ├── database/  (engine, Session, init, seed)
                   └── utils/     (helpers stateless)
```

**Regla de oro**: ningún router contiene queries SQL directas, ningún service importa FastAPI, ningún repository levanta `HTTPException`. Los errores de dominio son excepciones propias (`DomainError`) que un handler global traduce a HTTP.

## Árbol de carpetas

```
hackaton/
├── app/
│   ├── __init__.py
│   ├── main.py                  # FastAPI app, CORS, lifespan, static mount
│   ├── core/
│   │   ├── config.py            # Settings (pydantic-settings, lee .env)
│   │   ├── security.py          # hash, verify, encode/decode JWT
│   │   └── errors.py            # DomainError + handler global
│   ├── database/
│   │   ├── base.py              # DeclarativeBase
│   │   ├── session.py           # engine, SessionLocal, get_db dep
│   │   ├── init_db.py           # create_all + seed inicial
│   │   └── seed.py              # datos demo (usuarios, posts, propuestas)
│   ├── models/
│   │   ├── __init__.py          # re-exporta todos los modelos
│   │   ├── user.py
│   │   ├── post.py              # Post, Participation, Comment
│   │   ├── proposal.py          # Proposal, ProposalOption, Vote
│   │   ├── reputation.py        # ReputationEvent, Badge, UserBadge
│   │   └── opportunity.py       # Opportunity, OpportunityUnlock
│   ├── schemas/
│   │   ├── auth.py
│   │   ├── user.py
│   │   ├── post.py
│   │   ├── proposal.py
│   │   ├── reputation.py
│   │   └── opportunity.py
│   ├── repositories/
│   │   ├── user_repo.py
│   │   ├── post_repo.py
│   │   ├── proposal_repo.py
│   │   ├── reputation_repo.py
│   │   └── opportunity_repo.py
│   ├── services/
│   │   ├── auth_service.py
│   │   ├── post_service.py
│   │   ├── reputation_service.py    # núcleo del producto
│   │   ├── voting_service.py
│   │   ├── badge_service.py
│   │   └── opportunity_service.py
│   ├── auth/
│   │   └── deps.py              # get_current_user, require_role
│   ├── api/
│   │   └── v1/
│   │       ├── __init__.py      # router agregador
│   │       ├── auth.py
│   │       ├── posts.py
│   │       ├── reputation.py
│   │       ├── proposals.py
│   │       └── opportunities.py
│   └── utils/
│       ├── pagination.py
│       ├── images.py            # guardar, validar, resize
│       └── slug.py
├── static/
│   └── uploads/                 # imágenes servidas como /static/uploads/...
├── tests/                       # opcional en hackathon
├── .env.example
├── requirements.txt             # o pyproject.toml
├── README.md
└── run.sh                       # uvicorn app.main:app --reload
```

## Convenciones

- **Idioma**: código en inglés; cadenas de UI / contenido del seed en español. Los enums se exponen al FE en mayúsculas (`PROBLEM`, `INITIATIVE`).
- **Python ≥ 3.11** para `Self`, mejores `Enum`, y `tomllib`.
- **SQLAlchemy 2.0 estilo `Mapped[...]`** — no usar `Column` legacy.
- **Pydantic v2** — `model_config = ConfigDict(from_attributes=True)` para convertir desde ORM.
- **Sin lógica en routers**: el router valida input, llama un service, devuelve la respuesta.
- **Sin queries en services**: los services orquestan llamando a repositories.
- **Inyección por `Depends`**: `db: Session = Depends(get_db)`, `user: User = Depends(get_current_user)`.
- **Excepciones de dominio**:
  ```python
  class DomainError(Exception):
      code = "domain_error"
      status = 400
  class NotFound(DomainError): code, status = "not_found", 404
  class Forbidden(DomainError): code, status = "forbidden", 403
  class Conflict(DomainError): code, status = "conflict", 409
  ```
- **Type hints obligatorios** en funciones públicas. Atributos privados con `_`.
- **Logs** con `logging` estándar, nivel INFO por defecto, DEBUG en `.env` para dev.

## Dependencias (`requirements.txt`)

```
fastapi>=0.115
uvicorn[standard]>=0.32
sqlalchemy>=2.0
pydantic>=2.9
pydantic-settings>=2.5
python-jose[cryptography]>=3.3
passlib[bcrypt]>=1.7
python-multipart>=0.0.9
pillow>=10.4
```

Opcionales solo si sobra tiempo:
```
alembic>=1.13          # migraciones (post-hackathon)
pytest>=8.3            # tests
ruff>=0.6              # lint
```

## `main.py` — esqueleto

```python
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.api.v1 import api_router
from app.core.config import settings
from app.core.errors import register_exception_handlers
from app.database.init_db import init_db

@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()        # create_all + seed si DB vacía
    yield

app = FastAPI(
    title="CivicYouth API",
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/static", StaticFiles(directory="static"), name="static")
register_exception_handlers(app)
app.include_router(api_router, prefix="/api/v1")
```

## Manejo de errores

Handler global traduce `DomainError` y `ValidationError` a una forma estándar:

```json
{ "detail": "Mensaje legible", "code": "not_found" }
```

Esto mantiene el FE simple: siempre lee `error.response.data.detail`.

## CORS

```python
CORS_ORIGINS = ["http://localhost:3000", "http://127.0.0.1:3000"]
```

En demo/prod se agrega el dominio del FE desplegado (Vercel). No usar `["*"]` con `allow_credentials=True`.

## Static y uploads

- Carpeta `static/uploads/` versionada con `.gitkeep`.
- `utils/images.py.save_image(file)` → genera nombre con `uuid4` + ext segura (whitelist `.jpg .jpeg .png .webp`), redimensiona a ancho máx 1280px con Pillow, retorna URL pública `/static/uploads/<uuid>.jpg`.
- Tamaño máx 5 MB (validado por `python-multipart`).

## Escalabilidad futura (para el pitch)

Esta arquitectura permite, sin reescritura:

1. **Swap de SQLite → Postgres**: cambiar `DATABASE_URL`, agregar Alembic. Los modelos no cambian.
2. **Background jobs**: agregar `services/tasks.py` con APScheduler o Celery. Hoy los side effects son síncronos.
3. **Caching**: introducir Redis frente al `reputation_repo` (leaderboard es el primer candidato).
4. **WebSockets**: agregar `api/v1/ws/` para votos en tiempo real cuando el polling no escale.
5. **Storage S3**: reemplazar `utils/images.save_image` por un cliente boto3. La firma se mantiene.

Punto clave para el jurado: el dominio (reputación, votos, oportunidades) vive en `services/`, totalmente independiente del transporte HTTP y del motor de DB.
