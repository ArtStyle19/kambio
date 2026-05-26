# CivicYouth API

Plataforma comunitaria juvenil peruana. Acciones cívicas → reputación verificable → oportunidades reales.

## Arranque rápido

```bash
cd hackaton
chmod +x run.sh
./run.sh
```

O manualmente:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env    # edita SECRET_KEY antes de producción
uvicorn app.main:app --reload
```

API disponible en: `http://localhost:8000`
Docs interactivos: `http://localhost:8000/docs`

## Cuentas de demo (password: `demo1234`)

| Email | Rol | Distrito | Puntos aprox. |
|---|---|---|---|
| `mod@civic.pe` | MODERATOR | Miraflores | — |
| `valeria@civic.pe` | USER | San Juan de Lurigancho | ~88 (Brote) |
| `lucia@civic.pe` | USER | Comas | ~62 (Brote) |
| `kevin@civic.pe` | USER | Villa El Salvador | ~47 (Semilla) |

## Smoke test (90 segundos)

```bash
# 1. Login con Valeria (ya tiene reputación seed)
TOKEN=$(curl -s -X POST localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"valeria@civic.pe","password":"demo1234"}' | python3 -c "import sys,json; print(json.load(sys.stdin)['access_token'])")

# 2. Ver mi reputación
curl -s localhost:8000/api/v1/reputation/me \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool

# 3. Ver feed
curl -s 'localhost:8000/api/v1/posts?page=1&size=5' | python3 -m json.tool

# 4. Ver leaderboard
curl -s localhost:8000/api/v1/reputation/leaderboard | python3 -m json.tool

# 5. Ver votaciones
curl -s localhost:8000/api/v1/proposals \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool

# 6. Ver oportunidades
curl -s localhost:8000/api/v1/opportunities \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool
```

## Para partners (bancos, universidades, ONGs)

La Partner API permite que instituciones externas consulten la reputación de los jóvenes.

```bash
# BCP consulta la reputación de Valeria
curl -s http://localhost:8000/api/v1/external/users/4/reputation \
  -H "X-API-Key: pk_demo_bcp_1234567890"

# BCP busca jóvenes con 50+ pts en SJL
curl -s 'http://localhost:8000/api/v1/external/users/search?district=San%20Juan%20de%20Lurigancho&min_score=50' \
  -H "X-API-Key: pk_demo_bcp_1234567890"
```

**API keys demo:**

| Partner  | API Key                          |
|----------|----------------------------------|
| BCP      | `pk_demo_bcp_1234567890`        |
| Interbank| `pk_demo_interbank_1234567890`  |
| BBVA     | `pk_demo_bbva_1234567890`       |

**Endpoints externos:** `GET /api/v1/external/me`, `GET /external/users/{id}/reputation`, `GET /external/users/lookup?email=`, `GET /external/users/search?district=&min_score=`.

**Privacidad:** Cada usuario controla su visibilidad (`PATCH /api/v1/auth/me/privacy`). Toda consulta queda auditada (`GET /api/v1/auth/me/access-log`).

Docs completos en `specs/10-partner-api.md`.

## Estructura

```
app/
├── api/v1/          routers FastAPI
├── core/            config, security, errors
├── models/          SQLAlchemy 2.0
├── schemas/         Pydantic v2
├── services/        lógica de negocio
├── repositories/    acceso a DB
├── database/        session, init, seed
├── auth/            deps (get_current_user)
└── utils/           pagination, images
```

## Variables de entorno

Ver `.env.example`. En producción generar `SECRET_KEY` con:

```bash
openssl rand -hex 32
```

## Stack

- **FastAPI** + **uvicorn** — servidor ASGI
- **SQLAlchemy 2.0** (sync) + **SQLite** — ORM y DB
- **Pydantic v2** — validación
- **python-jose** + **passlib[bcrypt]** — JWT + hashing
- **Pillow** — resize de imágenes

## Diferenciador técnico

La reputación es event-sourcing ligero: cada punto es un row inmutable en `reputation_events` con `ref_type` + `ref_id`. El score = `SUM(points)`. Auditable, migrable a blockchain sin reescritura del dominio.
