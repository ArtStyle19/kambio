# 05 — Sistema de Reputación

Este es el **corazón del producto**. Diferencia el MVP de "otra app de voluntariado". Cuida tres principios:

1. **Inmutabilidad**: cada punto deja un evento en `reputation_events`. Nadie edita ni borra. Score = `SUM`.
2. **Centralización**: existe **un solo** punto que otorga reputación, `reputation_service.add_event(...)`. Todos los demás services lo llaman.
3. **Auditabilidad**: cada evento referencia `ref_type` + `ref_id` para trazar de dónde vino el punto.

## Tabla canónica de acciones

| Acción                       | Enum                  | Puntos | Cuándo                                                  | Idempotencia |
|---                           |---                    |---     |---                                                       |---           |
| Crear post problema          | `CREATE_PROBLEM`      | +5     | Al crear post tipo `PROBLEM`                            | 1 evento por post |
| Crear iniciativa/voluntariado| `CREATE_INITIATIVE`   | +20    | Al crear post `INITIATIVE` o `VOLUNTEER`                | 1 evento por post |
| Unirse a iniciativa          | `JOIN_INITIATIVE`     | +10    | Al hacer `POST /posts/{id}/join`                        | 1 evento por (user, post) |
| Comentar                     | `COMMENT`             | +1     | Al crear un comentario                                  | 1 evento por comentario |
| Votar en propuesta           | `VOTE`                | +2     | Al votar en una propuesta                               | 1 evento por (user, proposal) |
| Recibir apoyo (autor)        | `RECEIVE_SUPPORT`     | +15    | Cuando alguien apoya o se une a tu post                 | 1 evento por (post, supporter) |
| Completar actividad          | `COMPLETE_ACTIVITY`   | +30    | Cuando moderador marca `status=DONE` (autor)            | 1 evento por post |
| Completar (participante)     | `COMPLETE_ACTIVITY`   | +10    | Cuando moderador marca `status=DONE` (cada participante)| 1 evento por (post, user) |

> Reglas de idempotencia: la creación del evento es responsabilidad del service y debe consultar antes para no duplicar. Para JOIN se delega a `UniqueConstraint(user, post)` en `participations`; si el insert falla, no se crea evento.

## API del service

```python
# app/services/reputation_service.py
from sqlalchemy.orm import Session
from app.models.reputation import ReputationEvent
from app.models.enums import ReputationAction

POINTS: dict[ReputationAction, int] = {
    ReputationAction.CREATE_PROBLEM: 5,
    ReputationAction.CREATE_INITIATIVE: 20,
    ReputationAction.JOIN_INITIATIVE: 10,
    ReputationAction.COMMENT: 1,
    ReputationAction.VOTE: 2,
    ReputationAction.RECEIVE_SUPPORT: 15,
    ReputationAction.COMPLETE_ACTIVITY: 30,   # base; el caller pasa override si es participante
}

def add_event(
    db: Session,
    *,
    user_id: int,
    action: ReputationAction,
    ref_type: str | None = None,
    ref_id: int | None = None,
    override_points: int | None = None,
) -> ReputationEvent:
    points = override_points if override_points is not None else POINTS[action]
    event = ReputationEvent(
        user_id=user_id, action=action, points=points,
        ref_type=ref_type, ref_id=ref_id,
    )
    db.add(event)
    db.flush()  # commit lo maneja la sesión request
    # disparar evaluación de badges al final del request, no aquí
    return event

def get_score(db: Session, user_id: int) -> int:
    from sqlalchemy import func, select
    stmt = select(func.coalesce(func.sum(ReputationEvent.points), 0)).where(
        ReputationEvent.user_id == user_id
    )
    return db.execute(stmt).scalar_one()
```

Por qué `flush` y no `commit`: la sesión la cierra el `get_db` dep al terminar el request. Esto permite que un endpoint que crea post + dispara reputación + evalúa badges ejecute todo en **una sola transacción**. Si algo falla, rollback completo y no quedan inconsistencias.

## Niveles juveniles

Buckets calculados, no almacenados.

| Nivel    | Rango       | Color (UI)  |
|---       |---          |---          |
| Semilla  | 0 – 49      | gris        |
| Brote    | 50 – 149    | verde claro |
| Raíz     | 150 – 399   | verde       |
| Tronco   | 400 – 999   | esmeralda   |
| Bosque   | 1000+       | dorado      |

Helper:

```python
LEVELS = [
    ("Semilla", 0, 50),
    ("Brote", 50, 150),
    ("Raíz", 150, 400),
    ("Tronco", 400, 1000),
    ("Bosque", 1000, None),
]

def level_for(points: int) -> dict:
    for name, lo, hi in LEVELS:
        if hi is None or points < hi:
            next_at = hi
            progress = (points - lo) / (hi - lo) if hi else 1.0
            return {"name": name, "next_level_at": next_at, "progress_to_next": round(progress, 2)}
```

## Badges

Reglas declarativas evaluadas tras cada `add_event`. Implementación con una lista de funciones que retornan `bool`.

```python
# app/services/badge_service.py
from typing import Callable
from sqlalchemy.orm import Session
from app.models.reputation import Badge, UserBadge, ReputationEvent
from app.models.enums import ReputationAction

def evaluate_badges(db: Session, user_id: int) -> list[Badge]:
    """Otorga badges nuevos. Idempotente: ya tiene? skip."""
    rules: dict[str, Callable[[Session, int], bool]] = {
        "first_step":   _has_any_event,
        "local_voice":  _has_three_problems,
        "activator":    _has_initiative_with_5_participants,
        "civic_leader": _level_tronco_or_more,
    }
    awarded = []
    for code, predicate in rules.items():
        already = db.query(UserBadge).join(Badge).filter(
            UserBadge.user_id == user_id, Badge.code == code
        ).first()
        if already:
            continue
        if predicate(db, user_id):
            badge = db.query(Badge).filter(Badge.code == code).one()
            db.add(UserBadge(user_id=user_id, badge_id=badge.id))
            awarded.append(badge)
    return awarded
```

Predicados:

| Code           | Regla                                                          |
|---             |---                                                             |
| `first_step`   | Tiene al menos 1 `ReputationEvent`.                            |
| `local_voice`  | Tiene 3+ posts tipo `PROBLEM` en el mismo distrito que el user. |
| `activator`    | Es autor de al menos un post `INITIATIVE`/`VOLUNTEER` con ≥5 participaciones. |
| `civic_leader` | `get_score() >= 400` (nivel Tronco).                           |

Donde llamar `evaluate_badges`: al final de cada endpoint que dispare reputación. Una línea: `badge_service.evaluate_badges(db, user.id)`. Simple, predecible.

## Leaderboard

Query agregada con filtros opcionales:

```python
# app/repositories/reputation_repo.py
from datetime import datetime, timedelta
from sqlalchemy import select, func
from sqlalchemy.orm import Session
from app.models.reputation import ReputationEvent
from app.models.user import User

def leaderboard(
    db: Session,
    *,
    district: str | None = None,
    period: str = "all",
    limit: int = 50,
) -> list[dict]:
    stmt = (
        select(User.id, User.name, User.district, func.sum(ReputationEvent.points).label("points"))
        .join(ReputationEvent, ReputationEvent.user_id == User.id)
        .group_by(User.id)
        .order_by(func.sum(ReputationEvent.points).desc())
        .limit(limit)
    )
    if district:
        stmt = stmt.where(User.district == district)
    if period == "week":
        since = datetime.utcnow() - timedelta(days=7)
        stmt = stmt.where(ReputationEvent.created_at >= since)
    elif period == "month":
        since = datetime.utcnow() - timedelta(days=30)
        stmt = stmt.where(ReputationEvent.created_at >= since)
    return [dict(row._mapping) for row in db.execute(stmt)]
```

Performance: con 10k usuarios y 100k eventos sigue siendo rápido en SQLite. Cuando duela, agregar columna materializada `users.reputation_points` actualizada por trigger o tarea — sin tocar API.

## Historial visible en perfil

`GET /reputation/me` retorna los últimos 20 eventos enriquecidos:

```json
{
  "history": [
    {
      "action": "JOIN_INITIATIVE",
      "points": 10,
      "ref": { "type": "post", "id": 12, "title": "Reforestación..." },
      "created_at": "2026-05-25T18:00:00Z"
    }
  ]
}
```

Enriquecimiento del `ref` se hace en el service haciendo `JOIN` ligero por `ref_type`. No es polimorfismo SQL, es una rama if/else en Python — suficiente.

## Antifraude (preguntas anticipadas de jurado)

> "¿Cómo evitan que alguien farme reputación creando cuentas falsas?"

Respuesta honesta MVP + plan post-MVP:

- **MVP**: limitar 1 post por usuario por hora, voto único por DB, JOIN único por DB.
- **Post-MVP**: validación moderador para acciones de alto valor (`COMPLETE_ACTIVITY` ya lo requiere), validación cruzada con DNI/RENIEC (Perú), throttling por dispositivo, scoring por reputación de quien valida.
- **Diseño defendible**: como cada punto es un evento auditable, un análisis offline puede detectar patrones sospechosos sin reescribir nada. El modelo de blockchain queda como upgrade natural.

## Cuándo escribir `commit`

Una sola vez por request, automáticamente al final del context manager `get_db`. Si el service falla a mitad de camino, todo el evento + post + badge queda revertido. **Nunca** llamar `db.commit()` dentro de un service.
