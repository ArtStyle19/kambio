# 03 — API Endpoints (REST v1)

Base URL: `http://localhost:8000/api/v1`
Formato: JSON. Auth: `Authorization: Bearer <jwt>` salvo donde diga "público".
Errores: `{"detail": "...", "code": "..."}` con HTTP 400/401/403/404/409/422/500.

## Resumen

| Recurso        | Endpoints | Auth |
|---             |---        |---   |
| Auth           | 5         | mixto |
| Posts          | 8         | mixto |
| Reputation     | 3         | mixto |
| Proposals      | 5         | mixto |
| Opportunities  | 2         | sí    |
| External       | 4         | X-API-Key |
| **Total**      | **27**    |      |

---

## Auth — `/api/v1/auth`

### `POST /register`
Público. Crea usuario + retorna JWT.

Request:
```json
{
  "email": "kevin@civic.pe",
  "password": "demo1234",
  "name": "Kevin Ramos",
  "district": "Villa El Salvador"
}
```
Response `201`:
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "token_type": "bearer",
  "user": { "id": 3, "name": "Kevin Ramos", "role": "USER", "district": "Villa El Salvador" }
}
```
Errores: `409 conflict` si email existe; `422` si password < 8 chars.

```bash
curl -X POST localhost:8000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"kevin@civic.pe","password":"demo1234","name":"Kevin","district":"VES"}'
```

### `POST /login`
Público.
```json
{ "email": "kevin@civic.pe", "password": "demo1234" }
```
Response `200`: idéntico a register. `401` si credenciales inválidas.

### `PATCH /me/privacy`
Auth. Cambia visibilidad del perfil hacia partners externos.
Request:
```json
{ "is_public": false }
```
Response `200`:
```json
{ "is_public": false }
```

### `GET /me/access-log`
Auth. Historial paginado de consultas de partners al perfil del usuario. Query params: `page` (default 1), `size` (default 20, max 100).
Response `200`:
```json
{
  "items": [
    {
      "partner_name": "BCP",
      "partner_tier": "BANK",
      "endpoint": "/users/4/reputation",
      "result_status": "ok",
      "queried_at": "2026-05-25T18:00:00Z"
    }
  ],
  "total": 4,
  "page": 1,
  "size": 20
}
```
`result_status`: `ok` | `private` | `not_found`. Ordenado por más reciente primero.

### `GET /me`
Auth. Retorna perfil + score actual + nivel + badges.
```json
{
  "id": 3,
  "email": "kevin@civic.pe",
  "name": "Kevin Ramos",
  "district": "Villa El Salvador",
  "role": "USER",
  "avatar_url": null,
  "bio": null,
  "reputation": { "points": 45, "level": "Semilla", "next_level_at": 50 },
  "badges": [{ "code": "first_step", "name": "Primer Paso", "icon": "🌱" }]
}
```

---

## Posts — `/api/v1/posts`

### `GET /`
Público. Lista paginada con filtros.

Query params:
- `type` — `PROBLEM | INITIATIVE | VOLUNTEER` (opcional, repetible)
- `district` — texto
- `status` — `OPEN | IN_PROGRESS | DONE`
- `page` — int, default 1
- `size` — int, default 20, máx 50

Response:
```json
{
  "items": [
    {
      "id": 12,
      "type": "INITIATIVE",
      "title": "Reforestación Parque Ramón Castilla",
      "description": "Plantaremos 50 árboles...",
      "image_url": "/static/uploads/abc.jpg",
      "district": "San Juan de Lurigancho",
      "location": "Av. Próceres 1450",
      "status": "OPEN",
      "support_count": 24,
      "participant_count": 12,
      "created_at": "2026-05-25T14:30:00Z",
      "author": {
        "id": 4,
        "name": "Valeria Cruz",
        "avatar_url": null,
        "reputation_points": 80,
        "level": "Brote"
      }
    }
  ],
  "page": 1,
  "size": 20,
  "total": 87
}
```

```bash
curl 'localhost:8000/api/v1/posts?type=INITIATIVE&district=Comas&page=1'
```

### `POST /`
Auth. Multipart (porque puede llevar imagen).

Form fields:
- `type` (string, requerido)
- `title` (string, ≤160)
- `description` (string)
- `district` (string)
- `location` (string, opcional)
- `image` (file, opcional, ≤5MB, jpg/png/webp)

Response `201`: el post completo (mismo shape que un item del feed).
Side effect: dispara `ReputationEvent` (+20 si INITIATIVE/VOLUNTEER, +5 si PROBLEM).

```bash
curl -X POST localhost:8000/api/v1/posts \
  -H "Authorization: Bearer $TOKEN" \
  -F "type=INITIATIVE" \
  -F "title=Mural anti violencia" \
  -F "description=Llamado abierto..." \
  -F "district=VES" \
  -F "image=@./foto.jpg"
```

### `GET /{id}`
Público. Detalle + comentarios + indicador `is_participant` / `has_supported` si hay JWT.

### `POST /{id}/join`
Auth. Solo posts tipo `INITIATIVE` o `VOLUNTEER`. Idempotente: si ya es participante, devuelve `200` con el mismo estado (no duplica).
Side effect: `+10 JOIN_INITIATIVE` para el usuario; `+15 RECEIVE_SUPPORT` para el autor.
Response: `{"participant_count": 13, "is_participant": true}`.

### `POST /{id}/support`
Auth. Idempotente. Un usuario apoya una vez.
Side effect: `support_count += 1`; `+1 COMMENT`-like para apoyador; `+1 RECEIVE_SUPPORT` al autor.
Response: `{"support_count": 25, "has_supported": true}`.

### `POST /{id}/comments`
Auth.
Request: `{"body": "Me uno, llevo plantines."}`
Response `201`: el comentario `{"id", "body", "author": {...}, "created_at"}`.
Side effect: `+1 COMMENT` al autor del comentario.

### `GET /{id}/comments`
Público. Paginado.

### `PATCH /{id}/status`
Auth + (autor o moderador). Solo transiciones válidas: `OPEN → IN_PROGRESS → DONE`.
Request: `{"status": "DONE"}`
Side effect: si pasa a `DONE`, dispara `+30 COMPLETE_ACTIVITY` al autor y `+10` a cada participante confirmado.

---

## Reputation — `/api/v1/reputation`

### `GET /me`
Auth.
```json
{
  "points": 145,
  "level": "Brote",
  "next_level_at": 150,
  "progress_to_next": 0.96,
  "badges": [{ "code": "first_step", "name": "Primer Paso", "icon": "🌱", "awarded_at": "..." }],
  "history": [
    { "action": "JOIN_INITIATIVE", "points": 10, "ref_type": "post", "ref_id": 12, "created_at": "..." }
  ]
}
```

### `GET /leaderboard`
Público. Top 50.

Query: `district` (opcional), `period` (`week | month | all`, default `all`).

```json
{
  "items": [
    { "rank": 1, "user": { "id": 4, "name": "Valeria", "district": "SJL" }, "points": 380, "level": "Raíz" }
  ],
  "period": "all",
  "district": null
}
```

### `GET /users/{id}`
Público. Perfil público + reputación + historial reciente. Mismo shape que `/me` sin email.

---

## Proposals — `/api/v1/proposals`

### `GET /`
Público. Lista propuestas con conteo de votos.

Query: `district`, `status` (OPEN/CLOSED — derivado por `deadline`).

```json
{
  "items": [
    {
      "id": 1,
      "title": "¿Qué problema priorizar este mes en Comas?",
      "description": "Vota por la prioridad...",
      "district": "Comas",
      "deadline": "2026-06-01T23:59:00Z",
      "status": "OPEN",
      "total_votes": 47,
      "options": [
        { "id": 1, "text": "Limpieza", "votes": 22, "percentage": 46.8 },
        { "id": 2, "text": "Iluminación", "votes": 15, "percentage": 31.9 },
        { "id": 3, "text": "Áreas verdes", "votes": 10, "percentage": 21.3 }
      ],
      "author": { "id": 1, "name": "Ana Mod" }
    }
  ]
}
```

### `POST /`
Auth. Crea propuesta.
```json
{
  "title": "¿Qué actividad organizar el próximo sábado?",
  "description": "...",
  "district": "Comas",
  "deadline": "2026-06-05T23:59:00Z",
  "options": ["Reforestación", "Mural", "Limpieza de playa"]
}
```
Restricciones: 2 ≤ opciones ≤ 6, deadline > now() + 1h.

### `GET /{id}`
Público. Detalle + resultados agregados + `my_vote_option_id` si auth.

### `POST /{id}/vote`
Auth. Un voto por usuario, irreversible.
Request: `{"option_id": 2}`
Errores: `409 already_voted`, `409 proposal_closed`, `404 option_not_found`.
Side effect: `+2 VOTE`.

```bash
curl -X POST localhost:8000/api/v1/proposals/1/vote \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"option_id": 2}'
```

### `POST /{id}/comments`
Auth. Igual contrato que comentarios en posts.

---

## Opportunities — `/api/v1/opportunities`

### `GET /`
Auth. Lista todas, marcando estado para el usuario actual.
```json
{
  "items": [
    {
      "id": 1,
      "title": "Taller Liderazgo Cívico (online)",
      "type": "CURSO",
      "description": "...",
      "min_reputation": 50,
      "slots": 20,
      "slots_left": 17,
      "provider": "Municipalidad demo",
      "image_url": null,
      "status": "unlocked",        // unlocked | locked | claimed
      "reason": null               // o "Necesitas 50 puntos (tienes 32)"
    }
  ]
}
```

### `POST /{id}/claim`
Auth. Reclama una oportunidad si cumple el umbral. Idempotente.
Errores: `403 insufficient_reputation`, `409 no_slots_left`, `409 already_claimed`.
Response `200`:
```json
{ "status": "claimed", "claimed_at": "2026-05-25T18:00:00Z", "opportunity_id": 1 }
```

---

## External (Partners) — `/api/v1/external`

Auth: `X-API-Key: <api_key>`. Sin JWT. Para partners registrados (bancos, universidades, ONGs).

### `GET /me`
Verifica API key del partner. No toca usuarios.
Response `200`:
```json
{
  "id": 1, "name": "BCP", "slug": "bcp", "tier": "BANK",
  "contact_email": "api@bcp.pe", "description": "Banco de Crédito del Perú...",
  "logo_url": null
}
```
Errores: `401` si API key inválida o faltante.

### `GET /users/{user_id}/reputation`
Consulta reputación de un usuario específico.
Response `200`:
```json
{
  "user_id": 4, "name": "Valeria Cruz", "district": "San Juan de Lurigancho",
  "points": 88, "level": "Brote",
  "badges": [
    {"code": "first_step", "name": "Primer Paso", "icon": "🌱"},
    {"code": "local_voice", "name": "Voz Local", "icon": "📣"}
  ]
}
```
Errores: `401` (API key inválida), `404` (no encontrado o perfil privado).
Cada consulta se loguea en `partner_query_logs` con `result_status`: `ok` | `not_found` | `private`.

```bash
curl -s http://localhost:8000/api/v1/external/users/4/reputation \
  -H "X-API-Key: pk_demo_bcp_1234567890"
```

### `GET /users/lookup`
Busca usuario por email. Misma respuesta que `/reputation`.
Query: `?email=valeria@civic.pe`
Errores: igual que `/reputation`. `422` si falta email.

```bash
curl -s 'http://localhost:8000/api/v1/external/users/lookup?email=valeria@civic.pe' \
  -H "X-API-Key: pk_demo_bcp_1234567890"
```

### `GET /users/search`
Descubrimiento de usuarios públicos por criterios.
Query params: `district` (opcional), `min_score` (default 0), `page` (default 1), `size` (default 20, max 100).
Response `200`:
```json
{
  "items": [{ "user_id": 4, "name": "Valeria Cruz", "points": 88, "level": "Brote" }],
  "total": 1, "page": 1, "size": 20
}
```
Ordenado por puntos descendentes. Solo incluye usuarios con `is_public = true`.

```bash
curl -s 'http://localhost:8000/api/v1/external/users/search?district=San%20Juan%20de%20Lurigancho&min_score=50' \
  -H "X-API-Key: pk_demo_bcp_1234567890"
```

---

## Paginación

Esquema offset simple suficiente para hackathon:

```
GET /resource?page=2&size=20
```

Response trae `page`, `size`, `total`. Cursor-based queda como mejora futura cuando el feed crezca.

## Convenciones de respuesta

- Fechas: ISO 8601 UTC (`...Z`).
- IDs: `int`. Para producción se puede migrar a `uuid` sin cambio de contrato si el FE no asume formato.
- Booleans del estado del usuario actual van prefijados `is_*` o `has_*` (`is_participant`, `has_supported`, `has_voted`).
- Cuando un campo depende del JWT (vista personalizada), se omite si no hay auth — el FE no debe asumir su presencia.
