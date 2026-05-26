# 02 — Database Schema

## Diagrama ER (resumen ASCII)

```
                    ┌─────────────┐
                    │    User     │
                    └──────┬──────┘
       ┌───────────────────┼───────────────────┬─────────────────┐
       │                   │                   │                 │
       ▼                   ▼                   ▼                 ▼
   ┌────────┐        ┌─────────────┐     ┌────────────┐   ┌─────────────────┐
   │  Post  │◄──────►│Participation│     │    Vote    │   │ReputationEvent  │
   └───┬────┘        └─────────────┘     └─────┬──────┘   └─────────────────┘
       │                                       │
       ▼                                       ▼
   ┌────────┐                       ┌──────────────────┐
   │Comment │                       │  ProposalOption  │
   └────────┘                       └────────┬─────────┘
                                             │
                                             ▼
                                       ┌──────────┐
                                       │ Proposal │
                                       └──────────┘

    User ──N:M── Badge      (via UserBadge)
    User ──N:M── Opportunity (via OpportunityUnlock)

    Partner ──1:N── PartnerQueryLog
    PartnerQueryLog ──N:1── User (nullable, via user_id)
```

## Enums

```python
# app/models/enums.py
from enum import Enum

class UserRole(str, Enum):
    USER = "USER"
    MODERATOR = "MODERATOR"

class PostType(str, Enum):
    PROBLEM = "PROBLEM"          # denuncia / reporte
    INITIATIVE = "INITIATIVE"    # iniciativa creada por joven
    VOLUNTEER = "VOLUNTEER"      # llamado a voluntariado

class PostStatus(str, Enum):
    OPEN = "OPEN"
    IN_PROGRESS = "IN_PROGRESS"
    DONE = "DONE"

class ProposalStatus(str, Enum):
    OPEN = "OPEN"
    CLOSED = "CLOSED"            # derivado por deadline, no almacenado salvo cierre manual

class ReputationAction(str, Enum):
    CREATE_INITIATIVE = "CREATE_INITIATIVE"
    CREATE_PROBLEM = "CREATE_PROBLEM"
    JOIN_INITIATIVE = "JOIN_INITIATIVE"
    COMPLETE_ACTIVITY = "COMPLETE_ACTIVITY"
    RECEIVE_SUPPORT = "RECEIVE_SUPPORT"
    VOTE = "VOTE"
    COMMENT = "COMMENT"

class OpportunityType(str, Enum):
    CURSO = "CURSO"
    EVENTO = "EVENTO"
    BENEFICIO = "BENEFICIO"

class PartnerTier(str, Enum):
    BANK = "BANK"            # bancos / cajas / financieras
    EDUCATION = "EDUCATION"  # universidades, institutos
    NGO = "NGO"              # ONGs, fundaciones
    GOV = "GOV"              # gobierno, municipalidades
```

## Base declarativa

```python
# app/database/base.py
from sqlalchemy.orm import DeclarativeBase, MappedAsDataclass

class Base(DeclarativeBase):
    pass
```

## Modelos

### `User`

```python
# app/models/user.py
from datetime import datetime
from sqlalchemy import String, DateTime, Enum as SAEnum
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database.base import Base
from app.models.enums import UserRole

class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(String(255))
    name: Mapped[str] = mapped_column(String(120))
    district: Mapped[str] = mapped_column(String(80), index=True)
    avatar_url: Mapped[str | None] = mapped_column(String(255), default=None)
    bio: Mapped[str | None] = mapped_column(String(500), default=None)
    role: Mapped[UserRole] = mapped_column(SAEnum(UserRole), default=UserRole.USER)
    is_public: Mapped[bool] = mapped_column(Boolean, default=True, server_default="1")
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    posts: Mapped[list["Post"]] = relationship(back_populates="author", cascade="all, delete-orphan")
    participations: Mapped[list["Participation"]] = relationship(back_populates="user", cascade="all, delete-orphan")
    comments: Mapped[list["Comment"]] = relationship(back_populates="author", cascade="all, delete-orphan")
    reputation_events: Mapped[list["ReputationEvent"]] = relationship(back_populates="user", cascade="all, delete-orphan")
    badges: Mapped[list["UserBadge"]] = relationship(back_populates="user", cascade="all, delete-orphan")
    votes: Mapped[list["Vote"]] = relationship(back_populates="user", cascade="all, delete-orphan")
    unlocks: Mapped[list["OpportunityUnlock"]] = relationship(back_populates="user", cascade="all, delete-orphan")
```

### `Post`, `Participation`, `Comment`

```python
# app/models/post.py
from datetime import datetime
from sqlalchemy import String, Text, DateTime, ForeignKey, Enum as SAEnum, UniqueConstraint, Integer
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database.base import Base
from app.models.enums import PostType, PostStatus

class Post(Base):
    __tablename__ = "posts"

    id: Mapped[int] = mapped_column(primary_key=True)
    author_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    type: Mapped[PostType] = mapped_column(SAEnum(PostType), index=True)
    title: Mapped[str] = mapped_column(String(160))
    description: Mapped[str] = mapped_column(Text)
    image_url: Mapped[str | None] = mapped_column(String(255), default=None)
    district: Mapped[str] = mapped_column(String(80), index=True)
    location: Mapped[str | None] = mapped_column(String(160), default=None)  # texto libre, ej "Av. Brasil 1234"
    status: Mapped[PostStatus] = mapped_column(SAEnum(PostStatus), default=PostStatus.OPEN, index=True)
    support_count: Mapped[int] = mapped_column(Integer, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, index=True)

    author: Mapped["User"] = relationship(back_populates="posts")
    participations: Mapped[list["Participation"]] = relationship(back_populates="post", cascade="all, delete-orphan")
    comments: Mapped[list["Comment"]] = relationship(back_populates="post", cascade="all, delete-orphan")


class Participation(Base):
    __tablename__ = "participations"
    __table_args__ = (UniqueConstraint("user_id", "post_id", name="uq_user_post"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    post_id: Mapped[int] = mapped_column(ForeignKey("posts.id"), index=True)
    confirmed: Mapped[bool] = mapped_column(default=False)   # moderador o autor confirma asistencia
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    user: Mapped["User"] = relationship(back_populates="participations")
    post: Mapped["Post"] = relationship(back_populates="participations")


class Comment(Base):
    __tablename__ = "comments"

    id: Mapped[int] = mapped_column(primary_key=True)
    post_id: Mapped[int | None] = mapped_column(ForeignKey("posts.id"), index=True, default=None)
    proposal_id: Mapped[int | None] = mapped_column(ForeignKey("proposals.id"), index=True, default=None)
    author_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    body: Mapped[str] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    post: Mapped["Post | None"] = relationship(back_populates="comments")
    author: Mapped["User"] = relationship(back_populates="comments")
```

Nota: `Comment` polimórfico pragmático con dos FK nullables. En MVP basta; un check constraint puede asegurar exactamente uno no nulo.

### `Proposal`, `ProposalOption`, `Vote`

```python
# app/models/proposal.py
from datetime import datetime
from sqlalchemy import String, Text, DateTime, ForeignKey, UniqueConstraint, Integer
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database.base import Base

class Proposal(Base):
    __tablename__ = "proposals"

    id: Mapped[int] = mapped_column(primary_key=True)
    author_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    title: Mapped[str] = mapped_column(String(200))
    description: Mapped[str] = mapped_column(Text)
    district: Mapped[str] = mapped_column(String(80), index=True)
    deadline: Mapped[datetime] = mapped_column(DateTime, index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    options: Mapped[list["ProposalOption"]] = relationship(back_populates="proposal", cascade="all, delete-orphan")
    votes: Mapped[list["Vote"]] = relationship(back_populates="proposal", cascade="all, delete-orphan")


class ProposalOption(Base):
    __tablename__ = "proposal_options"

    id: Mapped[int] = mapped_column(primary_key=True)
    proposal_id: Mapped[int] = mapped_column(ForeignKey("proposals.id"), index=True)
    text: Mapped[str] = mapped_column(String(200))
    order: Mapped[int] = mapped_column(Integer, default=0)

    proposal: Mapped["Proposal"] = relationship(back_populates="options")
    votes: Mapped[list["Vote"]] = relationship(back_populates="option", cascade="all, delete-orphan")


class Vote(Base):
    __tablename__ = "votes"
    __table_args__ = (UniqueConstraint("user_id", "proposal_id", name="uq_user_proposal"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    proposal_id: Mapped[int] = mapped_column(ForeignKey("proposals.id"), index=True)
    option_id: Mapped[int] = mapped_column(ForeignKey("proposal_options.id"), index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    user: Mapped["User"] = relationship(back_populates="votes")
    proposal: Mapped["Proposal"] = relationship(back_populates="votes")
    option: Mapped["ProposalOption"] = relationship(back_populates="votes")
```

### `ReputationEvent`, `Badge`, `UserBadge`

```python
# app/models/reputation.py
from datetime import datetime
from sqlalchemy import String, Integer, DateTime, ForeignKey, Enum as SAEnum, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database.base import Base
from app.models.enums import ReputationAction

class ReputationEvent(Base):
    """Inmutable. La reputación = SUM(points) WHERE user_id=?. Auditable end-to-end."""
    __tablename__ = "reputation_events"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    action: Mapped[ReputationAction] = mapped_column(SAEnum(ReputationAction))
    points: Mapped[int] = mapped_column(Integer)
    ref_type: Mapped[str | None] = mapped_column(String(40), default=None)  # "post", "proposal", "participation"
    ref_id: Mapped[int | None] = mapped_column(Integer, default=None)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, index=True)

    user: Mapped["User"] = relationship(back_populates="reputation_events")


class Badge(Base):
    __tablename__ = "badges"

    id: Mapped[int] = mapped_column(primary_key=True)
    code: Mapped[str] = mapped_column(String(40), unique=True)  # "first_step", "local_voice"
    name: Mapped[str] = mapped_column(String(80))
    description: Mapped[str] = mapped_column(String(200))
    icon: Mapped[str] = mapped_column(String(20))               # emoji para MVP

    awarded_to: Mapped[list["UserBadge"]] = relationship(back_populates="badge", cascade="all, delete-orphan")


class UserBadge(Base):
    __tablename__ = "user_badges"
    __table_args__ = (UniqueConstraint("user_id", "badge_id", name="uq_user_badge"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    badge_id: Mapped[int] = mapped_column(ForeignKey("badges.id"), index=True)
    awarded_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    user: Mapped["User"] = relationship(back_populates="badges")
    badge: Mapped["Badge"] = relationship(back_populates="awarded_to")
```

### `Opportunity`, `OpportunityUnlock`

```python
# app/models/opportunity.py
from datetime import datetime
from sqlalchemy import String, Text, Integer, DateTime, ForeignKey, Enum as SAEnum, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database.base import Base
from app.models.enums import OpportunityType

class Opportunity(Base):
    __tablename__ = "opportunities"

    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str] = mapped_column(String(160))
    description: Mapped[str] = mapped_column(Text)
    type: Mapped[OpportunityType] = mapped_column(SAEnum(OpportunityType))
    min_reputation: Mapped[int] = mapped_column(Integer, default=0)
    slots: Mapped[int] = mapped_column(Integer, default=10)
    image_url: Mapped[str | None] = mapped_column(String(255), default=None)
    provider: Mapped[str] = mapped_column(String(120), default="Municipalidad demo")
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    unlocks: Mapped[list["OpportunityUnlock"]] = relationship(back_populates="opportunity", cascade="all, delete-orphan")


class OpportunityUnlock(Base):
    __tablename__ = "opportunity_unlocks"
    __table_args__ = (UniqueConstraint("user_id", "opportunity_id", name="uq_user_opportunity"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    opportunity_id: Mapped[int] = mapped_column(ForeignKey("opportunities.id"), index=True)
    claimed_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    user: Mapped["User"] = relationship(back_populates="unlocks")
    opportunity: Mapped["Opportunity"] = relationship(back_populates="unlocks")
```

### `Partner`, `PartnerQueryLog`

```python
# app/models/partner.py
from datetime import datetime
from sqlalchemy import Boolean, DateTime, Enum as SAEnum, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database.base import Base
from app.models.enums import PartnerTier

class Partner(Base):
    __tablename__ = "partners"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(120), unique=True)
    slug: Mapped[str] = mapped_column(String(60), unique=True, index=True)
    api_key_hash: Mapped[str] = mapped_column(String(128), unique=True, index=True)
    contact_email: Mapped[str] = mapped_column(String(255))
    tier: Mapped[PartnerTier] = mapped_column(SAEnum(PartnerTier))
    description: Mapped[str | None] = mapped_column(String(500), default=None)
    logo_url: Mapped[str | None] = mapped_column(String(255), default=None)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    query_logs: Mapped[list["PartnerQueryLog"]] = relationship(
        back_populates="partner", cascade="all, delete-orphan"
    )


class PartnerQueryLog(Base):
    """Auditoría inmutable de cada consulta de partner."""

    __tablename__ = "partner_query_logs"

    id: Mapped[int] = mapped_column(primary_key=True)
    partner_id: Mapped[int] = mapped_column(ForeignKey("partners.id"), index=True)
    user_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"), index=True, default=None)
    endpoint: Mapped[str] = mapped_column(String(80))
    query_params: Mapped[str | None] = mapped_column(String(255), default=None)
    result_status: Mapped[str] = mapped_column(String(20), default="ok")  # ok | not_found | private
    queried_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, index=True)

    partner: Mapped["Partner"] = relationship(back_populates="query_logs")
```

## Índices clave

Ya declarados arriba como `index=True`. Resumen:

| Tabla                | Columna(s)              |
|---                   |---                      |
| users                | email, district         |
| users                | is_public (para búsquedas de partners) |
| posts                | author_id, type, district, status, created_at |
| participations       | user_id, post_id, unique(user_id, post_id) |
| comments             | post_id, proposal_id, author_id |
| proposals            | author_id, district, deadline |
| votes                | user_id, proposal_id, option_id, unique(user_id, proposal_id) |
| reputation_events    | user_id, created_at     |
| user_badges          | unique(user_id, badge_id) |
| opportunity_unlocks  | unique(user_id, opportunity_id) |
| partners              | name (unique), slug (unique), api_key_hash (unique) |
| partner_query_logs    | partner_id, user_id, queried_at |

## Inicialización y seed

`init_db.py` ejecuta en este orden al arrancar:

1. `Base.metadata.create_all(engine)` — idempotente, crea tablas si no existen.
2. Si `users` está vacía → ejecuta `seed.py`.

### Contenido del seed

**Distritos**: Miraflores, Surco, San Juan de Lurigancho, Comas, Villa El Salvador.

**Usuarios** (password = `demo1234` para todos en dev):
- `mod@civic.pe` — Ana Mod (MODERATOR, Miraflores)
- `lucia@civic.pe` — Lucía Quispe (USER, Comas)
- `kevin@civic.pe` — Kevin Ramos (USER, Villa El Salvador)
- `valeria@civic.pe` — Valeria Cruz (USER, San Juan de Lurigancho)

**Posts** (5):
1. PROBLEM "Acumulación de basura en parque Las Lomas" — Lucía / Comas
2. PROBLEM "Postes sin luz en Av. Pachacutec" — Kevin / Villa El Salvador
3. INITIATIVE "Reforestación Parque Ramón Castilla" — Valeria / SJL — 12 participantes
4. VOLUNTEER "Reparto de loncheras saludables sábado" — Lucía / Comas
5. INITIATIVE "Mural juvenil anti-violencia" — Kevin / Villa El Salvador

**Propuestas** (2):
1. "¿Qué problema priorizar este mes en Comas?" — opciones: A) Limpieza, B) Iluminación, C) Áreas verdes — deadline en 7 días.
2. "¿Qué actividad organizar el próximo sábado?" — opciones: A) Reforestación, B) Mural, C) Limpieza de playa.

**Badges** (4):
- `first_step` — "Primer Paso" — 🌱 — "Tu primera acción cívica registrada"
- `local_voice` — "Voz Local" — 📣 — "Has publicado 3 reportes en tu distrito"
- `activator` — "Activador" — ⚡ — "Has organizado una iniciativa con 5+ participantes"
- `civic_leader` — "Líder Cívico" — 🏛️ — "Alcanzaste nivel Tronco (400+ puntos)"

**Oportunidades** (3):
- "Taller Liderazgo Cívico (online)" — CURSO — min 50 pts — 20 slots
- "Beca Joven Activista 2026" — BENEFICIO — min 200 pts — 5 slots
- "Acceso a Audiencia Municipal" — EVENTO — min 400 pts — 10 slots

**Partners** (3):
- BCP — BANK — `pk_demo_bcp_1234567890`
- Interbank — BANK — `pk_demo_interbank_1234567890`
- BBVA — BANK — `pk_demo_bbva_1234567890`

**PartnerQueryLogs** (3):
- BCP consultó la reputación de Valeria 3 veces (diferentes fechas) para que el access log de Valeria se vea poblado en la demo.

El seed debe dejar a Valeria con ~80 puntos y badges `first_step` + `local_voice` para que la demo arranque con la UI llena, no vacía. El presentador crea la cuenta nueva en vivo y muestra cómo gana reputación.

## Por qué este modelo es defensible

- **`ReputationEvent` inmutable**: si un jurado pregunta "¿cómo evitan inflar la reputación?", la respuesta es que cada punto tiene un evento auditable con `ref_type` + `ref_id`. Migrable a blockchain post-MVP sin reescribir el dominio.
- **Voto único garantizado por DB** (`UniqueConstraint`), no por la app. Imposible saltarse desde el FE.
- **Estado del post separado del feed**: el moderador puede mover el ciclo de vida sin tocar el contenido.
- **`Opportunity` desacoplada del usuario**: cuando se integre un partner real (universidad, municipio), solo cambia el provider.
- **`PartnerQueryLog` inmutable**: cada consulta de un partner queda registrada con timestamp, endpoint y resultado. El usuario puede auditar quién lo consultó y cuándo. La transparencia es total por diseño.
- **`is_public` asimétrico**: oculta al usuario de partners externos pero no de la comunidad interna. Modelo Stack Overflow: tu reputación es pública hacia afuera por default, pero vos decidís.
