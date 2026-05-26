# 08 — Roadmap Hackathon (48–72h)

Plan calibrado a **60 horas efectivas** de trabajo, asumiendo 72 horas calendario con descansos. Si la hackathon es de 48h, ejecutar B1–B5 y reducir B6 a 6 horas.

## División de equipo (sugerida)

| Rol              | Responsable                                                    |
|---               |---                                                             |
| BE-A (infra)     | Auth, setup, DB, seed, deploy, README                          |
| BE-B (feed)      | Posts, participaciones, comentarios, uploads                   |
| BE-C (dominio)   | Reputación, badges, votaciones, oportunidades                  |
| FE-A             | Landing, Auth, Layout, Feed                                    |
| FE-B             | Detalle de post, Propuesta, Perfil, Leaderboard, Oportunidades |
| Producto/Pitch   | Demo script, slides, ensayo                                    |

Mínimo viable: 2 BE + 2 FE + 1 pitch. Con 1 BE solo, recortar oportunidades.

---

## Bloques

### B1 — Cimientos (h 0–6) ⚙️

**Backend**
- Repo inicial, virtualenv, `requirements.txt`.
- `app/main.py` con CORS, static, lifespan, handler global de errores.
- `core/config.py`, `database/session.py`, `database/base.py`.
- Modelos: `User`. Tabla creada con `create_all`.
- `core/security.py` (hash + JWT).
- Endpoints `POST /auth/register`, `POST /auth/login`, `GET /auth/me`.
- `.env.example`, README sección "cómo correr".

**Frontend (en paralelo)**
- Next.js + Tailwind + shadcn iniciado.
- Layout base + tema.
- Pantallas login/register conectadas al BE.

**Hito demoable**: `curl /register` retorna JWT, `curl /me` con el token retorna el user. FE muestra "hola, {nombre}" tras login.

### B2 — Feed (h 6–14) 📰

**Backend**
- Modelos `Post`, `Participation`, `Comment`.
- `utils/images.py` (guardar + resize + validar).
- `POST /posts` (multipart), `GET /posts` con filtros + paginación, `GET /posts/{id}`.
- `POST /posts/{id}/comments`, `GET /posts/{id}/comments`.
- `POST /posts/{id}/support` (idempotente).
- Servir `/static/`.

**Frontend**
- Página Feed: lista con cards (autor, badge tipo, distrito, imagen, conteo).
- Filtros por tipo y distrito.
- Form de crear post (modal con shadcn Dialog).
- Página de detalle de post + sección comentarios.

**Hito demoable**: usuario crea post con imagen, aparece en feed, otro usuario comenta.

### B3 — Participación + Reputación (h 14–22) 🌟

**Backend**
- Modelos `ReputationEvent`, `Badge`, `UserBadge`.
- `services/reputation_service.py` (add_event, get_score, level_for).
- `services/badge_service.py` (predicados + evaluate_badges).
- Cablear reputación en todos los endpoints existentes (create_post, support, comment).
- `POST /posts/{id}/join` con `+10` + `+15 RECEIVE_SUPPORT` al autor.
- `PATCH /posts/{id}/status` (autor o moderador), dispara `COMPLETE_ACTIVITY` cuando llega a DONE.
- `GET /reputation/me` con historial enriquecido.
- `GET /reputation/leaderboard?district=&period=`.
- `GET /reputation/users/{id}`.
- Seed inicial completo (usuarios, posts, badges).

**Frontend**
- Componente `ReputationBadge` (nivel + barra de progreso) en perfil y cards.
- Página Perfil propia (`/me`) con score, badges, historial.
- Página Leaderboard con filtros.
- Botón "Me uno" en detalle de post → toast + refrescar score visible en topbar.

**Hito demoable**: el score del usuario cambia visiblemente al participar; aparece un badge; el leaderboard se mueve.

### B4 — Votaciones + Oportunidades (h 22–32) 🗳️🎁

**Backend**
- Modelos `Proposal`, `ProposalOption`, `Vote`.
- Modelos `Opportunity`, `OpportunityUnlock`.
- `services/voting_service.py` (create, cast_vote, results_for).
- `services/opportunity_service.py` (list_for, claim).
- Endpoints `GET /proposals`, `POST /proposals`, `GET /proposals/{id}`, `POST /proposals/{id}/vote`, `POST /proposals/{id}/comments`.
- Endpoints `GET /opportunities`, `POST /opportunities/{id}/claim`.
- Seed: 2 propuestas, 4 oportunidades.

**Frontend**
- Página Votaciones con cards de propuestas + barras de progreso.
- Detalle de propuesta con opciones radio, comentarios, refetch cada 5s.
- Página Oportunidades con grid (locked/unlocked/claimed visualmente distintos).
- Toast de claim exitoso.

**Hito demoable**: flujo completo end-to-end ejecutable; el presentador llega de 0 a oportunidad desbloqueada en menos de 2 minutos.

### B5 — Pulido, validaciones, bugs (h 32–42) 🧪

**Backend**
- Validaciones Pydantic finas (longitudes, regex de email, archivos).
- Mensajes de error legibles, en español si los lee el FE como string.
- Auditoría manual: cada acción crea exactamente el ReputationEvent esperado.
- Logs INFO con request id (middleware simple).
- Limpieza de imports, type hints completos.
- Validar idempotencia de join/support/claim.

**Frontend**
- Skeleton loaders, estados vacíos con copy juvenil.
- Toasts consistentes (éxito, error, info).
- Mobile responsive en feed, detalle, votaciones.
- Animaciones sutiles cuando sube la reputación (confetti opcional con `canvas-confetti`).
- Diseño coherente: tipografía Inter/Geist, colores Yape-like, esquinas redondeadas.

**Hito demoable**: el demo se siente "producto", no "proyecto de hackathon".

### B6 — Demo, deploy local, ensayo (h 42–60) 🎤

**Backend / DevOps**
- `run.sh` script de un solo comando.
- README pulido con sección "demo en 60 segundos".
- Datos seed verificados: la primera carga muestra UI llena.
- Backup de `app.db` justo antes de la presentación.
- (Opcional) Deploy a Render/Railway. Si falla, demo local con dos navegadores.

**Frontend**
- Build production probado.
- Variables `NEXT_PUBLIC_API_URL` apuntando bien.

**Equipo**
- Pitch escrito + ensayado 3 veces.
- Demo grabada como backup (Loom) por si la red falla.
- Slides ligeros (5 max): problema, MVP, diferenciador, demo, futuro.
- Q&A: practicar las 6 preguntas anticipadas del spec 09.

---

## Prioridad de corte (si se cae el tiempo)

En este orden se elimina hasta volver a un MVP demoable:

1. **Comentarios en propuestas** (los del feed se conservan).
2. **Imágenes en posts** (mostrar placeholder).
3. **Badges automáticos** (los seed badges siguen existiendo, no se otorgan en vivo).
4. **Oportunidades** (perder esto duele en el pitch — defenderlo).
5. **Leaderboard con filtros** (dejar solo el global).
6. **Histórico de reputación** (mostrar solo el score y nivel).

**Nunca cortar**: auth, feed, participación, score visible, una propuesta votable, al menos una oportunidad reclamable.

---

## Riesgos y mitigaciones

| Riesgo                                        | Mitigación                                                                |
|---                                            |---                                                                        |
| Scope creep (alguien propone IA o blockchain) | Spec 00 lista exclusiones. Apuntar a ellas y seguir.                      |
| Datos vacíos en demo                          | Seed obligatorio antes de B5. Validar UI con seed cargado.                |
| Deploy de última hora falla                   | Demo local con dos navegadores como plan A. Loom grabado como plan B.    |
| Reputación inconsistente                      | Centralizar en `reputation_service.add_event`. Cero llamadas a la DB de eventos fuera de ahí. |
| Pelea de transacciones / DB lock              | SQLite con `connect_args={"check_same_thread": False}`. Sesión por request. |
| Conflicto de upload de imágenes               | Whitelist de extensiones + uuid en nombre.                                |
| FE bloqueado por endpoint no listo            | API contract de spec 03 + datos seed → mock en FE con MSW si hace falta.  |
| Equipo se duerme y rompe lógica de reputación | Tests de smoke en bash al final de cada bloque (ver spec 04).             |
| JWT expira en vivo                            | 7 días de expiración + login rápido como backup.                          |

---

## Buenas prácticas obligatorias

- **Commits frecuentes** con mensaje claro. `feat(reputation): add badge evaluator`.
- **Una branch por persona**, merges a `main` cada bloque.
- **PRs no requeridos** en hackathon, pero el merge debe seguir a un smoke test local.
- **Sin código comentado**. Si no se usa, se borra. `git log` es la historia.
- **Tipos Python obligatorios** en funciones públicas. Hace que el IDE ayude a todos.
- **Sin secretos en repo**. `.env` en `.gitignore`, `.env.example` versionado.
- **Sin migraciones en MVP** — `create_all`. Cuando se introduzca Postgres post-hack, ahí entra Alembic.

---

## Pipeline de validación al final de cada bloque

Smoke check de 2 minutos:

1. `uvicorn app.main:app --reload` arranca sin warnings rojos.
2. `curl /api/v1/posts` retorna JSON con seed.
3. Crear cuenta nueva desde el FE.
4. Crear un post desde el FE.
5. Otro miembro del equipo participa.
6. El score sube en pantalla.

Si algo falla → bug crítico, no avanzar al siguiente bloque hasta arreglar.
