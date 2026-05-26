# 07 — Oportunidades (Impacto → Oportunidad)

Las oportunidades son el **cierre narrativo** del MVP: muestran que la reputación no es vanidad, **vale algo**. Por eso aunque en el MVP sean simuladas, su lugar en el flujo es crítico.

## Modelo

Una `Opportunity` es un recurso con:

- `title`, `description`, `type` (`CURSO | EVENTO | BENEFICIO`)
- `min_reputation` — umbral en puntos para desbloquearla
- `slots` — cantidad disponible
- `provider` — quién la ofrece (en MVP "Municipalidad demo", "Universidad demo")
- `image_url` — opcional

Un `OpportunityUnlock` registra que un usuario reclamó una oportunidad. Restricción única `(user, opportunity)` impide doble claim.

```
User ──N:M── Opportunity   via OpportunityUnlock
```

## Estados (vistos por el FE)

Para cada oportunidad listada al usuario actual, el backend retorna uno de tres estados:

| Estado     | Condición                                                                  |
|---         |---                                                                         |
| `unlocked` | `score >= min_reputation` y aún no reclamada                               |
| `locked`   | `score < min_reputation`. Incluye `reason: "Necesitas X puntos (tienes Y)"` |
| `claimed`  | Existe un `OpportunityUnlock` para este (user, opportunity)                |

Adicionalmente:

| `slots_left` | `slots - count(unlocks)` |
| Si `slots_left == 0`, el FE muestra "Agotada" pero deja `status` reflejando lo demás (`unlocked`/`locked`/`claimed`). |

## Service

```python
# app/services/opportunity_service.py
from sqlalchemy import select, func
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from app.core.errors import NotFound, Forbidden, Conflict
from app.models.opportunity import Opportunity, OpportunityUnlock
from app.models.user import User
from app.services import reputation_service

def list_for(db: Session, *, user: User) -> list[dict]:
    score = reputation_service.get_score(db, user.id)
    claimed_ids = {
        u.opportunity_id
        for u in db.query(OpportunityUnlock).filter_by(user_id=user.id)
    }
    counts = dict(
        db.execute(
            select(OpportunityUnlock.opportunity_id, func.count())
            .group_by(OpportunityUnlock.opportunity_id)
        ).all()
    )
    out = []
    for opp in db.query(Opportunity).order_by(Opportunity.min_reputation):
        unlocked = score >= opp.min_reputation
        claimed = opp.id in claimed_ids
        if claimed:
            status, reason = "claimed", None
        elif unlocked:
            status, reason = "unlocked", None
        else:
            status, reason = "locked", f"Necesitas {opp.min_reputation} puntos (tienes {score})"
        out.append({
            "id": opp.id,
            "title": opp.title,
            "description": opp.description,
            "type": opp.type.value,
            "min_reputation": opp.min_reputation,
            "slots": opp.slots,
            "slots_left": max(opp.slots - counts.get(opp.id, 0), 0),
            "provider": opp.provider,
            "image_url": opp.image_url,
            "status": status,
            "reason": reason,
        })
    return out


def claim(db: Session, *, user: User, opportunity_id: int) -> OpportunityUnlock:
    opp = db.get(Opportunity, opportunity_id)
    if not opp:
        raise NotFound("opportunity_not_found")

    score = reputation_service.get_score(db, user.id)
    if score < opp.min_reputation:
        raise Forbidden("insufficient_reputation")

    taken = db.execute(
        select(func.count(OpportunityUnlock.id)).where(OpportunityUnlock.opportunity_id == opp.id)
    ).scalar_one()
    if taken >= opp.slots:
        raise Conflict("no_slots_left")

    try:
        unlock = OpportunityUnlock(user_id=user.id, opportunity_id=opp.id)
        db.add(unlock)
        db.flush()
    except IntegrityError:
        db.rollback()
        raise Conflict("already_claimed")
    return unlock
```

## Endpoints (resumen, detalle en 03)

- `GET /opportunities` — auth — lista con estado por usuario.
- `POST /opportunities/{id}/claim` — auth — reclama si cumple.

No hay endpoint público para listar oportunidades sin login: ver el "candado" exige sentirse parte. Decisión de producto deliberada.

## Reglas finales (MVP)

1. Claim es **único por usuario** (`UniqueConstraint`).
2. Claim **no consume reputación**, solo la requiere. Esto incentiva acumular y no penaliza el éxito.
3. No hay expiración del claim en MVP (no se "quema").
4. La oportunidad no se asigna a un evento real — solo deja el row. Si sobra tiempo, generar un PDF "voucher" como sorpresa de demo.

## Seed obligatorio

| Título                                | Tipo        | min_pts | slots | Para qué cuenta                                    |
|---                                    |---          |---      |---    |---                                                  |
| Taller Liderazgo Cívico (online)      | CURSO       | 50      | 20    | Desbloqueable temprano — refuerza "vale la pena"   |
| Pack de descuentos cafeterías locales | BENEFICIO   | 120     | 50    | Económico — tangible para jóvenes                  |
| Beca Joven Activista 2026             | BENEFICIO   | 200     | 5     | Aspiracional — narrativa del pitch                 |
| Acceso a Audiencia Municipal          | EVENTO      | 400     | 10    | Cívico — el "techo" simbólico del MVP              |

La curva 50→120→200→400 está calibrada para que un usuario nuevo desbloquee la primera en la demo en vivo (creando 1 iniciativa + 1 participación + 2 comentarios).

## Demo flow tie-in

El presentador hace en vivo:

1. Crea cuenta (0 pts).
2. Publica un problema (+5).
3. Crea una iniciativa (+20). → ya en 25.
4. Vota una propuesta (+2). → 27.
5. Otro miembro del equipo (cuenta seed) se une a su iniciativa: +15 RECEIVE_SUPPORT. → 42.
6. Comenta dos veces (+2). → 44.
7. Apoya un post (+1 al apoyador). → 45.
8. El moderador (cuenta seed) marca DONE el problema → +30 al autor. → **75 pts**.
9. Va a Oportunidades: la primera está `unlocked`. Reclama. Aplausos.

Total demo: ~90 segundos para llegar al cierre narrativo.

## Escalabilidad futura (Q&A jurado)

- **¿Cómo se vuelven reales?** Integración con partners (ONGs, universidades, municipalidad). El modelo no cambia; agregar `provider_id` que apunta a una tabla `partners` cuando exista.
- **¿Modelo de negocio?** Comisión por slot patrocinado, freemium para municipalidades que quieran panel propio, datos agregados (anonimizados) de necesidades juveniles por distrito.
- **¿Cómo evitan inflación de oportunidades?** Los partners aportan slots reales; el sistema solo asigna. El operador del MVP no inventa.
- **¿Y la verificación de identidad para becas reales?** Hook listo: agregar campo `requires_id_verification` en `Opportunity` y un flujo separado en v1.
