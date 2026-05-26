# 09 — Pitch & Demo Flow

## Las 3 frases que el equipo memoriza

> **Problema**: En el Perú, la mayoría de jóvenes que quieren involucrarse en su comunidad no tienen dónde hacerlo visible, dónde acumular reconocimiento, ni dónde votar lo que pasa en su distrito.
>
> **Solución**: CivicYouth convierte cada acción cívica — publicar un problema, organizar una jornada, participar, votar — en reputación verificable que abre puertas a oportunidades reales.
>
> **Diferenciador**: No es otra app de voluntariado. Es la primera plataforma juvenil peruana donde **impacto se vuelve capital social verificable** y **el capital social abre puertas concretas**.

Tres frases. 30 segundos. Las dice el pitch lead, los demás las saben.

## Pitch de 3 minutos (estructura)

| Tiempo | Tramo                                                       |
|---     |---                                                          |
| 0:00   | "Lima, sábado. Lucía ve basura acumulada en su parque..."  |
| 0:20   | Problema en 3 frases (visibilidad, reconocimiento, voz)    |
| 0:40   | "Y si cada acción dejara huella..." → presentar concepto    |
| 1:00   | **DEMO EN VIVO — 90 segundos**                              |
| 2:30   | Diferenciador + escalabilidad + mercado                     |
| 2:50   | Cierre: *"la participación juvenil puede ser capital social verificable"* |

## Demo en vivo — guion de 8 pasos (90 segundos)

Setup: dos navegadores abiertos, sesión seed (Lucía) ya logueada en el navegador B. Navegador A vacío. Pantalla grande conectada al navegador A. Terminal abierta con curl listo para el paso 8.

| # | Paso                                                                  | Duración | Lo que el jurado ve                                  |
|---|---                                                                    |---       |---                                                   |
| 1 | Registrar cuenta nueva con email, nombre, distrito                    | 10s      | Onboarding limpio, JWT instantáneo                  |
| 2 | Publicar problema "Inseguridad en Av. X" con foto                     | 12s      | Feed se actualiza, score sube a 5                   |
| 3 | Crear iniciativa "Patrullaje vecinal joven"                           | 10s      | Score sube a 25, badge "Primer Paso" aparece        |
| 4 | Cambiar al navegador B (Lucía) — se une a la iniciativa                | 8s       | Contador de participantes a 1                       |
| 5 | Volver al navegador A → score sube a 40 (RECEIVE_SUPPORT +15)         | 5s       | Animación de subida de puntos                       |
| 6 | Ir a Votaciones, votar "¿Qué priorizar este mes?"                     | 10s      | Resultados con barras se actualizan en vivo (polling) |
| 7 | Ir a Oportunidades → "Taller Liderazgo Cívico" desbloqueada → claim  | 15s      | Estado pasa a "claimed", toast aplaudible            |
| **8** | **Abrir terminal → BCP consulta la reputación del joven vía curl**   | **12s**  | **"BCP en este momento puede ver tu reputación"**    |

Total: ~100s con buffer. El cierre visual es el curl del paso 8 en pantalla mostrando el score en JSON real — esa es la línea de pitch hecha realidad: *"Esto que ven es la API real. Mañana un banco pone esto en su backend de credit scoring y un joven de Comas accede a un crédito que antes no le daban porque no tenía historial bancario — pero sí tiene historial cívico."*

## Cuentas de demo (precargadas via seed)

| Email             | Password   | Rol       | Distrito             | Estado en demo                          |
|---                |---         |---        |---                   |---                                       |
| `mod@civic.pe`    | `demo1234` | MODERATOR | Miraflores           | Para marcar `DONE` si la demo lo necesita |
| `lucia@civic.pe`  | `demo1234` | USER      | Comas                | Cuenta del navegador B                  |
| `kevin@civic.pe`  | `demo1234` | USER      | Villa El Salvador    | Posts visibles en feed                  |
| `valeria@civic.pe`| `demo1234` | USER      | San Juan de Lurigancho | Top del leaderboard inicial          |

Si la demo se rompe: el presentador usa Valeria (top del leaderboard, 80+ pts, 1 badge, oportunidad desbloqueada) y muestra el flujo desde su perfil.

## Slides (5 max, opcionales)

1. **Título + 1 imagen** ("Lucía y su parque").
2. **El problema** (3 bullets de impacto + 1 estadística — usar fuente real: ENAHO o estudio INEI sobre participación juvenil).
3. **La solución en un diagrama** (post → participación → reputación → oportunidad).
4. **Pantalla del producto** (mockup o screenshot).
5. **Visión + equipo + contacto**.

Si la red falla, las slides quedan como respaldo del demo. Imágenes en el deck, no links.

## Q&A anticipado — respuestas listas

### 1. "¿Cómo evitan que se gamee la reputación?"

> Cada punto es un evento inmutable con autor, acción y referencia. La acción de mayor valor (`COMPLETE_ACTIVITY`, +30) requiere validación de un moderador, lo que ata la reputación a evidencia humana. En v1 sumamos límites por hora, fingerprinting de dispositivo y validación con DNI/RENIEC. El diseño event-sourced permite auditar y revocar puntos sin migración.

### 2. "¿Por qué los jóvenes usarían esto y no Instagram o TikTok?"

> Porque las redes sociales premian atención, no acción cívica. Aquí el feedback inmediato no son likes, es **reputación con consecuencia económica**: un curso real, una beca, una audiencia con la municipalidad. Es el primer producto donde hacer algo bueno por tu distrito te abre puertas medibles.

### 3. "¿Cómo se monetiza?"

> Cuatro líneas viables:
> 1. **Partners pagan suscripción** por acceso a la API (tiered: BASIC gratuito limitado, PRO con búsqueda avanzada y webhooks).
> 2. **Partners premium pagan por placements** en la sección de Oportunidades.
> 3. **Municipalidades pagan por dashboard** de propuestas y problemas estructurados por distrito.
> 4. **Datos agregados anónimos** vendidos a institutos de investigación urbana.
>
> El usuario joven nunca paga.

### 4. "¿Esto reemplaza la democracia?"

> No. Es **consultivo no vinculante**. Le damos a la municipalidad una señal estructurada y verificable de qué piensan los jóvenes del distrito. La democracia formal pasa por el voto electoral; esto pasa por participación cotidiana entre elecciones.

### 5. "¿Por qué SQLite y no Postgres? ¿No es de juguete?"

> Por velocidad de hackathon. La arquitectura (capas, repositorios, services) está diseñada para cambiar el motor sin tocar el dominio. Migrar a Postgres son 30 minutos y una variable de entorno. SQLite hoy nos deja iterar más rápido.

### 6. "¿Cómo escalaría a 1 millón de usuarios?"

> En orden de prioridad:
> 1. Postgres + Alembic (cero cambios al código).
> 2. Cachear leaderboard con Redis (1 query, función ya aislada).
> 3. Background jobs para badges (mover de inline a Celery).
> 4. CDN para `static/uploads/` → S3.
> 5. WebSockets para votaciones masivas.
>
> Ninguno requiere rewrite.

### 7. "¿Cuál es el riesgo más grande del producto?"

> Adquisición. Construir comunidad inicial es duro. Mitigación: piloto con un municipio aliado (Miraflores o SJL) que precargue propuestas y oportunidades reales — semilla institucional que da motivos a los jóvenes para registrarse desde el día 1.

### 8. "¿Esto reemplaza el credit score?"

> No. Lo **complementa** con una dimensión cívica que la banca tradicional no captura. Un joven de Comas puede no tener historial crediticio, pero sí tiene 2 años de activismo comunitario verificable, 88 puntos de reputación y el badge "Voz Local". Eso le dice al banco algo que Equifax nunca le va a decir: esta persona es confiable, constante y tiene arraigo en su comunidad. Para un microcrédito o una tarjeta de crédito inicial, esa señal es valiosa.

### 9. "¿Quién va a confiar en esto?"

> Empezamos con un partner aliado (Caja Trujillo, Cofide, o una fintech de inclusión financiera juvenil). Su caso de uso valida el modelo. Bank grade security (bcrypt + API keys) más transparencia total (access log) hacen que el siguiente partner confíe porque el primero ya lo hizo. Es el mismo patrón que Plaid o Belvo usaron para convertirse en el rail de open banking en Latinoamérica: un early adopter bank valida, el resto sigue.

## Lo que el equipo NO debe decir en la demo

- ❌ "Es un MVP, no está terminado". Es **el MVP**, y está terminado para lo que ofrece.
- ❌ "Si tuviéramos más tiempo agregaríamos IA". Ya está en el roadmap como visión futura, ahí.
- ❌ "Es como Yape pero...". La inspiración visual sí es Yape; el producto es nuevo.
- ❌ Disculpas por bugs en vivo. Si algo falla, "permítanme mostrar desde otra cuenta" y continuar.

## Cierre — la línea que se queda en la cabeza del jurado

> *"En el Perú, miles de jóvenes ya están haciendo cosas buenas por sus comunidades. Lo único que les faltaba era una forma de que esas acciones contaran. Hoy cuentan."*

Pausa. Sonrisa. Gracias.
