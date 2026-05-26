# 10 — Partner API (Bancos consumen reputación)

## Por qué existe

CivicYouth cierra el ciclo **impacto → reputación → oportunidades reales** cuando las oportunidades no solo viven dentro de la app, sino que **terceros reales** (bancos, universidades, ONGs) pueden consultar la reputación de un joven desde su propio backend y ofrecer productos diferenciados: créditos, becas, descuentos, pasantías.

Es el diferenciador técnico-narrativo más fuerte para el jurado: no es una simulación, es una API real que un banco puede integrar hoy.

## Modelo conceptual

```
┌──────────┐     X-API-Key      ┌──────────────┐
│  Partner │ ──────────────────▶ │  CivicYouth  │
│ (BCP)    │                    │     API      │
└──────────┘                    └──────┬───────┘
                                       │
                          ┌────────────┼────────────┐
                          ▼            ▼            ▼
                     Reputación    Búsqueda      Lookup
                     por user_id   por distrito  por email
```

- **Partner**: institución registrada con API key hasheada.
- **PartnerQueryLog**: registro inmutable de cada consulta — el usuario puede ver quién lo consultó.
- **is_public** (User): toggle de privacidad. Default `true`. Si es `false`, el usuario es invisible para partners (404).

## Autenticación

Header `X-API-Key: <api_key>`. Sin Bearer JWT — separación clara entre user auth y partner auth.

API keys se hashean con bcrypt (mismo mecanismo que passwords). El plaintext solo se imprime al seedear. En producción se generan con `secrets.token_urlsafe(32)`.

### API keys de demo

| Partner  | API Key                          |
|----------|----------------------------------|
| BCP      | `pk_demo_bcp_1234567890`        |
| Interbank| `pk_demo_interbank_1234567890`  |
| BBVA     | `pk_demo_bbva_1234567890`       |

## Privacidad

Modelo **público por default** estilo Stack Overflow: la reputación de un usuario es consultable por **cualquier partner registrado**, salvo que el usuario marque su perfil como privado (`PATCH /auth/me/privacy`).

- `is_public = false`: el usuario **no aparece** en búsquedas/lookup de partners. Las consultas directas devuelven **404** (no 403 — no revelamos si el usuario existe).
- `is_public = false` **no afecta** la visibilidad dentro de la app (leaderboard, perfiles públicos, feed). El usuario sigue siendo visible para otros usuarios de CivicYouth. Solo los partners externos son bloqueados.
- **Siempre se loguea**: incluso el intento fallido por privacidad queda registrado con `result_status = "private"`. El usuario puede ver que alguien intentó consultarlo.

## Endpoints externos (partners)

Base: `http://localhost:8000/api/v1/external`

Todos requieren header `X-API-Key`.

### `GET /me`

Verifica que la API key es válida. No toca usuarios.

```bash
curl -s http://localhost:8000/api/v1/external/me \
  -H "X-API-Key: pk_demo_bcp_1234567890"
```

Response `200`:
```json
{
  "id": 1,
  "name": "BCP",
  "slug": "bcp",
  "tier": "BANK",
  "contact_email": "api@bcp.pe",
  "description": "Banco de Crédito del Perú — aliado estratégico...",
  "logo_url": null
}
```

### `GET /users/{user_id}/reputation`

Consulta la reputación de un usuario específico. Devuelve score, nivel y badges.

```bash
curl -s http://localhost:8000/api/v1/external/users/4/reputation \
  -H "X-API-Key: pk_demo_bcp_1234567890"
```

Response `200`:
```json
{
  "user_id": 4,
  "name": "Valeria Cruz",
  "district": "San Juan de Lurigancho",
  "points": 88,
  "level": "Brote",
  "badges": [
    {"code": "first_step", "name": "Primer Paso", "icon": "🌱"},
    {"code": "local_voice", "name": "Voz Local", "icon": "📣"}
  ]
}
```

Errores:
- `401` — API key inválida o faltante.
- `404` — Usuario no encontrado o perfil privado. No se revela cuál de los dos casos aplica.

### `GET /users/lookup`

Busca un usuario por email. Misma respuesta que `/reputation`.

```bash
curl -s 'http://localhost:8000/api/v1/external/users/lookup?email=valeria@civic.pe' \
  -H "X-API-Key: pk_demo_bcp_1234567890"
```

Query params:
- `email` (requerido) — email del usuario a buscar.

Errores:
- `401` — API key inválida o faltante.
- `404` — Usuario no encontrado o perfil privado.
- `422` — email faltante o inválido.

### `GET /users/search`

Descubrimiento de usuarios por criterios. Ideal para que un banco encuentre jóvenes en un distrito específico con cierto nivel de reputación.

```bash
curl -s 'http://localhost:8000/api/v1/external/users/search?district=San%20Juan%20de%20Lurigancho&min_score=50' \
  -H "X-API-Key: pk_demo_bcp_1234567890"
```

Query params:
- `district` (opcional) — filtra por distrito.
- `min_score` (opcional, default `0`) — puntaje mínimo de reputación.
- `page` (opcional, default `1`) — página.
- `size` (opcional, default `20`, max `100`) — resultados por página.

Response `200`:
```json
{
  "items": [
    {
      "user_id": 4,
      "name": "Valeria Cruz",
      "district": "San Juan de Lurigancho",
      "points": 88,
      "level": "Brote",
      "badges": [...]
    }
  ],
  "total": 1,
  "page": 1,
  "size": 20
}
```

Ordenado por puntos descendentes. Solo incluye usuarios con `is_public = true`.

## Endpoints user-facing nuevos

### `PATCH /api/v1/auth/me/privacy`

Cambia la visibilidad del perfil hacia partners externos.

```bash
curl -s -X PATCH http://localhost:8000/api/v1/auth/me/privacy \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"is_public": false}'
```

Request:
```json
{"is_public": false}
```

Response `200`:
```json
{"is_public": false}
```

Requiere auth (JWT).

### `GET /api/v1/auth/me/access-log`

Historial paginado de quién consultó el perfil del usuario autenticado.

```bash
curl -s http://localhost:8000/api/v1/auth/me/access-log \
  -H "Authorization: Bearer $TOKEN"
```

Query params:
- `page` (opcional, default `1`)
- `size` (opcional, default `20`, max `100`)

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
  "total": 3,
  "page": 1,
  "size": 20
}
```

- `result_status`: `ok` (consulta exitosa), `private` (perfil privado, partner vio 404), `not_found` (usuario no existe).
- Ordenado por `queried_at` descendente (más reciente primero).

## Audit trail

Cada consulta de cualquier partner queda registrada en `partner_query_logs`:

| Campo          | Descripción                                        |
|----------------|----------------------------------------------------|
| `partner_id`   | Qué institución consultó                           |
| `user_id`      | A quién consultó (null si búsqueda/lookup sin match)|
| `endpoint`     | Qué endpoint se usó                                |
| `query_params` | Parámetros de la query (para lookup/search)         |
| `result_status`| `ok`, `not_found`, `private`                        |
| `queried_at`   | Timestamp de la consulta                           |

El log es inmutable — no se actualiza ni se borra. Es la base de la transparencia del sistema.

## Curl examples completos

```bash
# 1. Partner BCP se autentica
curl -s http://localhost:8000/api/v1/external/me \
  -H "X-API-Key: pk_demo_bcp_1234567890"

# 2. BCP consulta reputación de Valeria
curl -s http://localhost:8000/api/v1/external/users/4/reputation \
  -H "X-API-Key: pk_demo_bcp_1234567890"

# 3. BCP busca jóvenes con 50+ pts en SJL
curl -s 'http://localhost:8000/api/v1/external/users/search?district=San%20Juan%20de%20Lurigancho&min_score=50' \
  -H "X-API-Key: pk_demo_bcp_1234567890"

# 4. Valeria revisa quién consultó su perfil
TOKEN=$(curl -s -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"valeria@civic.pe","password":"demo1234"}' \
  | python3 -c "import sys,json; print(json.load(sys.stdin)['access_token'])")
curl -s http://localhost:8000/api/v1/auth/me/access-log \
  -H "Authorization: Bearer $TOKEN"

# 5. Valeria marca su perfil como privado
curl -s -X PATCH http://localhost:8000/api/v1/auth/me/privacy \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"is_public": false}'

# 6. BCP reintenta → 404
curl -s http://localhost:8000/api/v1/external/users/4/reputation \
  -H "X-API-Key: pk_demo_bcp_1234567890"

# 7. Sin API key → 401
curl -s http://localhost:8000/api/v1/external/users/4/reputation
```

## Q&A pitch específico de Partner API

### "¿Qué pasa con los datos del joven?"

> El joven ve **exactamente** quién lo consultó, cuándo y para qué. La visibilidad es pública por default (modelo Stack Overflow: tu reputación habla por vos), pero con un switch la apagás. El banco nunca ve email, DNI ni datos de contacto — solo nombre, distrito, score, nivel y badges. Los datos sensibles solo salen de CivicYouth cuando el joven decide contactar al banco por fuera.

### "¿Cómo monetizan?"

> Tres líneas viables:
> 1. **Partners pagan por suscripción** para acceder a la API (tiered: BASIC gratuito limitado, PRO con búsqueda avanzada y webhooks).
> 2. **Partners premium pagan por placements** en la sección de Oportunidades.
> 3. **Datos agregados anónimos** para investigación urbana y políticas públicas.
>
> El usuario joven nunca paga. El valor está en que los bancos acceden a un segmento que hoy es invisible para el sistema financiero tradicional.

### "¿Cómo escala a 100 partners?"

> En orden de prioridad:
> 1. **Rate limiting** con slowapi por API key (gratis en FastAPI).
> 2. **API key rotable** vía endpoint `POST /external/keys/rotate`.
> 3. **Postgres** para búsquedas eficientes con índice compuesto `(district, is_public)` y subquery de score.
> 4. **Cache del score** en Redis para evitar SUM en cada request.
> 5. **Dashboard de partner** con métricas de uso, webhooks para notificaciones.
>
> La arquitectura actual (capas, servicios, repos) permite migrar de SQLite a Postgres en 30 minutos sin tocar el dominio.

### "¿Esto reemplaza el credit score?"

> No. Lo **complementa** con una dimensión cívica que la banca tradicional no captura. Un joven de Comas puede no tener historial crediticio, pero sí tiene 2 años de activismo comunitario verificable, 88 puntos de reputación y el badge "Voz Local". Eso le dice al banco algo que Equifax nunca le va a decir: esta persona es confiable, constante y tiene arraigo en su comunidad. Para un microcrédito o una tarjeta de crédito inicial, esa señal es valiosa.

### "¿Quién va a confiar en esto?"

> Empezamos con un partner aliado (Caja Trujillo, Cofide, o una fintech de inclusión financiera juvenil). Su caso de uso valida el modelo. Bank grade security (bcrypt + API keys deterministas) más transparencia total (access log) hacen que el siguiente partner confíe porque el primero ya lo hizo. Es el mismo patrón que Plaid o Belvo usaron para convertirse en el rail de open banking en Latinoamérica: un early adopter bank valida, el resto sigue.

## Limitaciones conocidas (MVP)

- **Sin rate limit**: CORS estricto + API key son suficientes para demo. Agregar slowapi post-MVP.
- **API keys no rotables**: solo cambian con re-seed. Post-MVP: `POST /external/keys/rotate`.
- **Sin snapshots firmados**: la respuesta es JSON simple, no incluye firma criptográfica. En v1 se agrega HMAC o JWS para que el partner pueda verificar que la respuesta no fue alterada en tránsito.
- **is_public = false cae a 404**: no revelamos si el usuario existe o no. Mismo patrón que login (no revelar si email existe). A un partner que recibe 404 no le decimos si fue "no existe" o "es privado".
