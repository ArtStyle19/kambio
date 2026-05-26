# 06 — Sistema de Votaciones

Votaciones locales son la pieza más "cívica" del MVP. Diferencia el producto de una red social genérica: no solo se publica y se apoya, **se decide**.

## Modelo conceptual

Una **Proposal** es una pregunta con N opciones (`ProposalOption`), abierta hasta un `deadline`, asociada a un distrito. Un **Vote** conecta un usuario con exactamente una opción de la propuesta. La unicidad `(user, proposal)` se garantiza en DB con `UniqueConstraint`.

```
Proposal (1) ──── (N) ProposalOption
   │                       │
   └──(1)──(N) Vote ────(N)─┘
              │
              └── User
```

## Reglas de negocio

- **Un voto por usuario por propuesta**. Garantizado por `uq_user_proposal`.
- **Voto irreversible en MVP**. Simplifica UI y elimina race conditions. Cuando alguien pregunte "¿y si me equivoco?", respuesta: "lo agregamos en v1, el modelo lo soporta — basta cambiar `unique(user, proposal)` a `unique(user, proposal, valid_until_null)` y permitir revocaciones".
- **Estado derivado**: `OPEN` si `deadline > now()`, `CLOSED` si no. No hay flag persistido. Esto evita cron.
- **Crear propuesta**: cualquier usuario autenticado. En post-MVP se gatea por reputación o por rol moderador.
- **Votar en propuesta cerrada**: `409 proposal_closed`.
- **2 ≤ opciones ≤ 6**, **deadline > now() + 1h**, validado en Pydantic.

## Esquemas Pydantic

```python
# app/schemas/proposal.py
from datetime import datetime
from pydantic import BaseModel, Field, field_validator, ConfigDict

class ProposalCreate(BaseModel):
    title: str = Field(min_length=8, max_length=200)
    description: str = Field(min_length=10, max_length=2000)
    district: str = Field(min_length=2, max_length=80)
    deadline: datetime
    options: list[str] = Field(min_length=2, max_length=6)

    @field_validator("options")
    @classmethod
    def options_unique_non_empty(cls, v):
        cleaned = [o.strip() for o in v if o.strip()]
        if len(cleaned) != len(set(cleaned)):
            raise ValueError("options must be unique")
        if len(cleaned) < 2:
            raise ValueError("at least 2 valid options")
        return cleaned

class OptionResult(BaseModel):
    id: int
    text: str
    votes: int
    percentage: float
    model_config = ConfigDict(from_attributes=True)

class ProposalOut(BaseModel):
    id: int
    title: str
    description: str
    district: str
    deadline: datetime
    status: str                # "OPEN" | "CLOSED" calculado
    total_votes: int
    options: list[OptionResult]
    author: dict
    my_vote_option_id: int | None = None
    model_config = ConfigDict(from_attributes=True)

class VoteCreate(BaseModel):
    option_id: int
```

## Service

```python
# app/services/voting_service.py
from datetime import datetime
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from app.core.errors import NotFound, Conflict, DomainError
from app.models.proposal import Proposal, ProposalOption, Vote
from app.models.user import User
from app.models.enums import ReputationAction
from app.services import reputation_service, badge_service

def create_proposal(db: Session, *, author: User, payload) -> Proposal:
    if payload.deadline <= datetime.utcnow():
        raise DomainError("deadline_must_be_future")
    proposal = Proposal(
        author_id=author.id,
        title=payload.title,
        description=payload.description,
        district=payload.district,
        deadline=payload.deadline,
    )
    db.add(proposal)
    db.flush()
    for i, text in enumerate(payload.options):
        db.add(ProposalOption(proposal_id=proposal.id, text=text, order=i))
    db.flush()
    return proposal


def cast_vote(db: Session, *, user: User, proposal_id: int, option_id: int) -> Proposal:
    proposal = db.get(Proposal, proposal_id)
    if not proposal:
        raise NotFound("proposal_not_found")
    if proposal.deadline <= datetime.utcnow():
        raise Conflict("proposal_closed")
    option = db.get(ProposalOption, option_id)
    if not option or option.proposal_id != proposal.id:
        raise NotFound("option_not_found")
    try:
        db.add(Vote(user_id=user.id, proposal_id=proposal.id, option_id=option.id))
        db.flush()
    except IntegrityError:
        db.rollback()
        raise Conflict("already_voted")
    reputation_service.add_event(
        db, user_id=user.id, action=ReputationAction.VOTE,
        ref_type="proposal", ref_id=proposal.id,
    )
    badge_service.evaluate_badges(db, user.id)
    return proposal
```

## Resultados agregados

Una sola query para conteo de votos por opción de una propuesta:

```python
# app/repositories/proposal_repo.py
from sqlalchemy import select, func
from sqlalchemy.orm import Session
from app.models.proposal import ProposalOption, Vote

def results_for(db: Session, proposal_id: int) -> list[dict]:
    stmt = (
        select(
            ProposalOption.id, ProposalOption.text, ProposalOption.order,
            func.count(Vote.id).label("votes"),
        )
        .outerjoin(Vote, Vote.option_id == ProposalOption.id)
        .where(ProposalOption.proposal_id == proposal_id)
        .group_by(ProposalOption.id)
        .order_by(ProposalOption.order)
    )
    rows = list(db.execute(stmt).mappings())
    total = sum(r["votes"] for r in rows)
    return [
        {
            "id": r["id"],
            "text": r["text"],
            "votes": r["votes"],
            "percentage": round((r["votes"] / total * 100) if total else 0, 1),
        }
        for r in rows
    ]
```

## "Tiempo real" — pragmático

Sin WebSockets en MVP. El FE refrescará automáticamente cada **5 segundos** mientras la página de detalle está abierta, y siempre tras un voto.

Implementación FE (TanStack Query):

```ts
useQuery({
  queryKey: ['proposal', id],
  queryFn: () => api.getProposal(id),
  refetchInterval: 5000,
  refetchIntervalInBackground: false,
})
```

Cuando un jurado pregunte "¿es realmente tiempo real?": respuesta honesta. *"Polling cada 5s es suficiente para participación cívica local; WebSockets están listos para entrar cuando una votación pase de 1000 votos/minuto."*

## Cierre y resultados finales

- Cuando `deadline <= now()`, la propuesta se considera `CLOSED` automáticamente al leerla.
- El `GET /proposals/{id}` sigue devolviendo resultados completos; el FE renderiza un badge "Cerrada" y deshabilita el botón.
- Para una opción "ganadora": el FE marca la opción con mayor `votes`. Empate visual aceptado (sin tiebreaker en MVP).

## Comentarios en propuestas

Reutilizan `Comment` con `proposal_id` en vez de `post_id`. Mismo contrato, mismo service. Útil para que jóvenes argumenten su voto y la audiencia perciba debate.

## Filtros de listado

`GET /proposals` acepta:

- `district` — exacto.
- `status=OPEN` — `WHERE deadline > now()`.
- `status=CLOSED` — `WHERE deadline <= now()`.
- `mine=true` (auth) — propuestas creadas por el user actual.

Ordenamiento por defecto: `OPEN` primero (por `deadline` ascendente), luego `CLOSED` (por `created_at` descendente).

## Antifraude y gobernanza (Q&A jurado)

- **¿Cómo evitan votos falsos?** Constraint único en DB (`(user, proposal)`), JWT obligatorio, registro requiere email. En v1 sumamos validación moderador para propuestas oficiales.
- **¿Quién puede crear propuestas?** Cualquier usuario en MVP; en v1 se gatea por reputación mínima (`min_reputation=50`) o aprobación moderador. El modelo no cambia.
- **¿Y si la propuesta es ofensiva?** Roadmap incluye flag de moderación. En MVP el moderador puede eliminar manualmente desde DB.
- **¿Resultados oficiales?** El MVP es **consultivo no vinculante**. La narrativa al jurado: damos a la municipalidad una señal estructurada y verificable de la voluntad juvenil del distrito.

## Performance

- `votes` con `UniqueConstraint` y dos índices más (`option_id`, `proposal_id`) — count agregado es O(votes_de_la_proposal).
- Sin caché en MVP. Si una propuesta vira viral durante la demo, el polling cada 5s con SQLite aguanta tranquilamente miles de lecturas.
