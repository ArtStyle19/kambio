# 00 — Overview del MVP

## Problema

Los jóvenes peruanos enfrentan barreras estructurales para involucrarse en iniciativas comunitarias y espacios de decisión local:

- **Invisibilidad**: no hay un canal único donde su voz llegue a vecinos y autoridades.
- **Falta de reconocimiento**: el voluntariado no deja huella verificable; nada los diferencia frente a futuros empleadores, becas o líderes locales.
- **Fricción de acceso**: oportunidades (cursos, becas, eventos) viven dispersas en redes informales.
- **Desconfianza**: las votaciones locales se sienten lejanas, opacas y dominadas por adultos.

## Idea central

Una **plataforma comunitaria juvenil** donde cada acción cívica (publicar un problema, organizar una jornada, participar, votar) suma puntos a una **reputación verificable** que desbloquea **oportunidades reales**.

> *"La participación comunitaria puede convertirse en reputación y oportunidades reales."*

## Diferenciador

No es "otra app de voluntariado". El diferenciador técnico y narrativo es:

| Otras apps                          | Este MVP                                                    |
|---                                  |---                                                          |
| Likes y comentarios                 | Reputación con historial inmutable (event sourcing ligero)  |
| Voluntariados aislados              | Feed + votaciones + oportunidades en un solo flujo          |
| Centrado en ONGs                    | Centrado en el joven y su distrito                          |
| Gamificación cosmética              | Gamificación con consecuencia (desbloqueo de beneficios)    |

El primer ecosistema cívico juvenil donde **bancos consultan reputación verificable** vía API para ofrecer productos diferenciados (créditos, becas, descuentos).

## Alcance del MVP (IN)

1. Autenticación email + JWT.
2. Feed comunitario con tres tipos de post: problema, iniciativa, voluntariado.
3. Participación: unirse, apoyar, comentar.
4. Reputación: puntos por acción, niveles, badges, leaderboard.
5. Votaciones locales: propuestas con opciones, un voto por usuario, resultados agregados.
6. Perfil juvenil público con historial.
7. Oportunidades simuladas desbloqueables por umbral de reputación.
8. Rol moderador para validar actividades completadas.
9. **Partner API**: bancos e instituciones consultan reputación vía API (X-API-Key), con privacidad por usuario y audit trail completo.

## Fuera de alcance (visión futura)

- IA (recomendador, moderación automática, resúmenes).
- Blockchain / NFT de reputación.
- Microservicios / event bus.
- WebSockets para tiempo real (se usa polling).
- Notificaciones push, email transaccional.
- Pagos, integración con municipios reales, OAuth social.
- App móvil nativa (la PWA del FE basta).
- QR avanzado de validación (queda como opcional).

## Stack obligatorio

| Capa     | Tecnología                                                     |
|---       |---                                                             |
| Backend  | FastAPI, SQLAlchemy 2.0 (sync), SQLite, Pydantic v2, JWT       |
| Auth     | passlib[bcrypt], python-jose                                   |
| Storage  | Filesystem local (`static/uploads/`) vía `StaticFiles`         |
| Frontend | Next.js (App Router), TypeScript, TailwindCSS, shadcn/ui       |
| FE state | TanStack Query, Zustand (opcional), Axios                      |
| Dev      | uvicorn, pip-tools/uv, ruff (opcional), pytest (opcional)      |

## Glosario

- **Post**: publicación del feed. Tres tipos: `PROBLEM`, `INITIATIVE`, `VOLUNTEER`.
- **Iniciativa**: post de tipo `INITIATIVE` o `VOLUNTEER` al que otros usuarios pueden unirse.
- **Participación**: row que conecta `user ↔ post` cuando alguien se une.
- **Propuesta**: votación con N opciones y deadline. Modelo separado del feed.
- **Voto**: relación `user ↔ proposal_option`, único por `(user, proposal)`.
- **Reputación**: suma de `ReputationEvent.points` de un usuario. Inmutable, auditable.
- **Badge**: insignia desbloqueable por reglas declarativas (ej. "primer post").
- **Nivel**: bucket calculado del score (Semilla → Bosque).
- **Oportunidad**: recurso (curso/evento/beneficio) con `min_reputation`. Se reclama con `claim`.
- **Moderador**: rol que puede marcar posts como `DONE` y disparar reputación final.
- **Partner**: institución externa (banco, universidad, ONG) registrada con API key que consulta reputación de usuarios.
- **Access Log**: registro inmutable de cada consulta de partner — el usuario puede ver quién lo consultó y cuándo.

## Matriz de cobertura del prompt original

| Requerimiento del prompt                             | Spec donde vive                |
|---                                                   |---                             |
| Autenticación, registro, login, roles                | 04                             |
| Feed comunitario, posts, imágenes, ubicación         | 02, 03                         |
| Comentarios                                          | 02, 03                         |
| Sistema de participación                             | 02, 03                         |
| Sistema de reputación + puntos                       | 05                             |
| Badges, niveles, leaderboard                         | 05                             |
| Validación manual / moderador                        | 04, 05                         |
| Votaciones locales, propuestas, resultados           | 06                             |
| Perfil juvenil                                       | 03, 05                         |
| Oportunidades simuladas                              | 07                             |
| Partner API (bancos, privacidad, audit log)          | 10                             |
| Arquitectura limpia FastAPI                          | 01                             |
| Modelos SQLAlchemy                                   | 02                             |
| Endpoints REST                                       | 03                             |
| JWT seguridad                                        | 04                             |
| Roadmap hackathon                                    | 08                             |
| Pitch, demo flow, diferenciador, Q&A                 | 09                             |
| Escalabilidad futura, riesgos, buenas prácticas      | 01, 08                         |
