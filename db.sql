-- ============================================================================
-- CivicYouth — Base de datos de demostración
-- ============================================================================
-- Este archivo SQL es autocontenido: crea las tablas, inserta datos seed y
-- contiene queries comentadas que muestran cómo funciona el sistema en vivo.
-- Motor: SQLite (MVP). Compatible con PostgreSQL con cambios mínimos.
--
-- Ejecutar:
--   sqlite3 civic.db < civicyouth_demo.sql
-- ============================================================================

PRAGMA foreign_keys = ON;

-- ============================================================================
-- PARTE 1: ESQUEMA COMPLETO
-- ============================================================================

-- --------------------------------------------------------------------------
-- 1.1 Tablas principales
-- --------------------------------------------------------------------------

CREATE TABLE users (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    email           TEXT    NOT NULL UNIQUE,
    password_hash   TEXT    NOT NULL,
    name            TEXT    NOT NULL,
    district        TEXT    NOT NULL,
    avatar_url      TEXT,
    bio             TEXT,
    role            TEXT    NOT NULL DEFAULT 'USER'  CHECK(role IN ('USER', 'MODERATOR')),
    created_at      TEXT    NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_users_email    ON users(email);
CREATE INDEX idx_users_district ON users(district);

CREATE TABLE posts (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    author_id       INTEGER NOT NULL REFERENCES users(id),
    type            TEXT    NOT NULL CHECK(type IN ('PROBLEM', 'INITIATIVE', 'VOLUNTEER')),
    title           TEXT    NOT NULL,
    description     TEXT    NOT NULL,
    image_url       TEXT,
    district        TEXT    NOT NULL,
    location        TEXT,
    status          TEXT    NOT NULL DEFAULT 'OPEN' CHECK(status IN ('OPEN', 'IN_PROGRESS', 'DONE')),
    support_count   INTEGER NOT NULL DEFAULT 0,
    created_at      TEXT    NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_posts_author_id  ON posts(author_id);
CREATE INDEX idx_posts_type       ON posts(type);
CREATE INDEX idx_posts_district   ON posts(district);
CREATE INDEX idx_posts_status     ON posts(status);
CREATE INDEX idx_posts_created_at ON posts(created_at);

CREATE TABLE participations (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id     INTEGER NOT NULL REFERENCES users(id),
    post_id     INTEGER NOT NULL REFERENCES posts(id),
    confirmed   INTEGER NOT NULL DEFAULT 0,       -- 0=false, 1=true (SQLite no tiene BOOLEAN)
    created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
    CONSTRAINT uq_user_post UNIQUE(user_id, post_id)
);
CREATE INDEX idx_participations_user_id ON participations(user_id);
CREATE INDEX idx_participations_post_id ON participations(post_id);

CREATE TABLE proposals (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    author_id   INTEGER NOT NULL REFERENCES users(id),
    title       TEXT    NOT NULL,
    description TEXT    NOT NULL,
    district    TEXT    NOT NULL,
    deadline    TEXT    NOT NULL,                 -- ISO 8601 UTC
    created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_proposals_author_id ON proposals(author_id);
CREATE INDEX idx_proposals_district  ON proposals(district);
CREATE INDEX idx_proposals_deadline  ON proposals(deadline);

CREATE TABLE proposal_options (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    proposal_id INTEGER NOT NULL REFERENCES proposals(id) ON DELETE CASCADE,
    text        TEXT    NOT NULL,
    sort_order  INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX idx_proposal_options_proposal_id ON proposal_options(proposal_id);

CREATE TABLE votes (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id     INTEGER NOT NULL REFERENCES users(id),
    proposal_id INTEGER NOT NULL REFERENCES proposals(id),
    option_id   INTEGER NOT NULL REFERENCES proposal_options(id),
    created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
    CONSTRAINT uq_user_proposal UNIQUE(user_id, proposal_id)
);
CREATE INDEX idx_votes_user_id     ON votes(user_id);
CREATE INDEX idx_votes_proposal_id ON votes(proposal_id);
CREATE INDEX idx_votes_option_id   ON votes(option_id);

CREATE TABLE comments (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    post_id     INTEGER REFERENCES posts(id),
    proposal_id INTEGER REFERENCES proposals(id),
    author_id   INTEGER NOT NULL REFERENCES users(id),
    body        TEXT    NOT NULL,
    created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
    -- Al menos uno de post_id o proposal_id debe ser NOT NULL
    CHECK(post_id IS NOT NULL OR proposal_id IS NOT NULL)
);
CREATE INDEX idx_comments_post_id     ON comments(post_id);
CREATE INDEX idx_comments_proposal_id ON comments(proposal_id);
CREATE INDEX idx_comments_author_id   ON comments(author_id);

-- ============================================================================
-- 1.2 Sistema de reputación
-- ============================================================================

CREATE TABLE reputation_events (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id     INTEGER NOT NULL REFERENCES users(id),
    action      TEXT    NOT NULL CHECK(action IN (
                    'CREATE_INITIATIVE', 'CREATE_PROBLEM', 'JOIN_INITIATIVE',
                    'COMPLETE_ACTIVITY', 'RECEIVE_SUPPORT', 'VOTE', 'COMMENT'
                )),
    points      INTEGER NOT NULL,
    ref_type    TEXT,                            -- 'post', 'proposal', 'participation'
    ref_id      INTEGER,
    created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_reputation_events_user_id   ON reputation_events(user_id);
CREATE INDEX idx_reputation_events_created_at ON reputation_events(created_at);

CREATE TABLE badges (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    code        TEXT    NOT NULL UNIQUE,
    name        TEXT    NOT NULL,
    description TEXT    NOT NULL,
    icon        TEXT    NOT NULL
);

CREATE TABLE user_badges (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id     INTEGER NOT NULL REFERENCES users(id),
    badge_id    INTEGER NOT NULL REFERENCES badges(id),
    awarded_at  TEXT    NOT NULL DEFAULT (datetime('now')),
    CONSTRAINT uq_user_badge UNIQUE(user_id, badge_id)
);
CREATE INDEX idx_user_badges_user_id  ON user_badges(user_id);
CREATE INDEX idx_user_badges_badge_id ON user_badges(badge_id);

-- ============================================================================
-- 1.3 Oportunidades
-- ============================================================================

CREATE TABLE opportunities (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    title           TEXT    NOT NULL,
    description     TEXT    NOT NULL,
    type            TEXT    NOT NULL CHECK(type IN ('CURSO', 'EVENTO', 'BENEFICIO')),
    min_reputation  INTEGER NOT NULL DEFAULT 0,
    slots           INTEGER NOT NULL DEFAULT 10,
    image_url       TEXT,
    provider        TEXT    NOT NULL DEFAULT 'Municipalidad demo',
    created_at      TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE opportunity_unlocks (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id         INTEGER NOT NULL REFERENCES users(id),
    opportunity_id  INTEGER NOT NULL REFERENCES opportunities(id),
    claimed_at      TEXT    NOT NULL DEFAULT (datetime('now')),
    CONSTRAINT uq_user_opportunity UNIQUE(user_id, opportunity_id)
);
CREATE INDEX idx_opportunity_unlocks_user_id        ON opportunity_unlocks(user_id);
CREATE INDEX idx_opportunity_unlocks_opportunity_id ON opportunity_unlocks(opportunity_id);

-- ============================================================================
-- 1.4 Tokens públicos para partners externos (bancos, ONGs, universidades)
-- ============================================================================
-- Cada usuario puede generar un token público que comparte con un partner.
-- El partner consulta GET /api/v1/partners/score?token=xxx (sin login previo).
-- El endpoint retorna score, nivel, badges e info pública del perfil.
-- El usuario puede revocar el token en cualquier momento desde su perfil.

CREATE TABLE user_public_tokens (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token       TEXT    NOT NULL UNIQUE,             -- UUID v4, ej: "550e8400-e29b-..."
    label       TEXT    NOT NULL DEFAULT 'Sin etiqueta', -- "Banco Ripley", "ONG X"
    is_active   INTEGER NOT NULL DEFAULT 1,          -- 1=activo, 0=revocado
    created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
    revoked_at  TEXT
);
CREATE INDEX idx_user_public_tokens_user_id ON user_public_tokens(user_id);
CREATE INDEX idx_user_public_tokens_token   ON user_public_tokens(token);

-- ============================================================================
-- PARTE 2: DATOS SEED
-- ============================================================================
-- password = demo1234 hasheado con bcrypt (12 rounds)
-- hash precomputado para simplificar seed:
-- $2b$12$LJ3m4ys3GZfnYMz8kVsKaOTSfGHLhKJuN5wJd8KvXsAJ0rBPh3RWe

-- --------------------------------------------------------------------------
-- 2.1 Usuarios (4: 1 moderador + 3 usuarios)
-- --------------------------------------------------------------------------

INSERT INTO users (id, email, password_hash, name, district, role, bio) VALUES
(1, 'mod@civic.pe',
 '$2b$12$LJ3m4ys3GZfnYMz8kVsKaOTSfGHLhKJuN5wJd8KvXsAJ0rBPh3RWe',
 'Ana Mod', 'Miraflores', 'MODERATOR',
 'Moderadora de la plataforma CivicYouth. Promoviendo la participación juvenil en Miraflores.'),

(2, 'lucia@civic.pe',
 '$2b$12$LJ3m4ys3GZfnYMz8kVsKaOTSfGHLhKJuN5wJd8KvXsAJ0rBPh3RWe',
 'Lucía Quispe', 'Comas', 'USER',
 'Estudiante de ingeniería ambiental. Creo que los jóvenes podemos cambiar nuestro distrito.'),

(3, 'kevin@civic.pe',
 '$2b$12$LJ3m4ys3GZfnYMz8kVsKaOTSfGHLhKJuN5wJd8KvXsAJ0rBPh3RWe',
 'Kevin Ramos', 'Villa El Salvador', 'USER',
 'Artista urbano y activista. El arte transforma comunidades.'),

(4, 'valeria@civic.pe',
 '$2b$12$LJ3m4ys3GZfnYMz8kVsKaOTSfGHLhKJuN5wJd8KvXsAJ0rBPh3RWe',
 'Valeria Cruz', 'San Juan de Lurigancho', 'USER',
 'Líder juvenil en SJL. Organizando a mi comunidad desde las bases.');

-- --------------------------------------------------------------------------
-- 2.2 Posts (5: 2 problemas, 2 iniciativas, 1 voluntariado)
-- --------------------------------------------------------------------------

INSERT INTO posts (id, author_id, type, title, description, district, location, status, support_count, created_at)
VALUES
-- Post 1: PROBLEM de Lucía en Comas
(1, 2, 'PROBLEM',
 'Acumulación de basura en parque Las Lomas',
 'Desde hace dos semanas el camión recolector no pasa por la zona del parque Las Lomas. Los vecinos estamos preocupados por el riesgo sanitario. Necesitamos que la municipalidad intervenga urgentemente.',
 'Comas', 'Parque Las Lomas, Av. Universitaria cdra. 45', 'OPEN', 4,
 '2026-05-20 10:00:00'),

-- Post 2: PROBLEM de Kevin en VES
(2, 3, 'PROBLEM',
 'Postes sin luz en Av. Pachacutec',
 'Tres postes consecutivos en la Av. Pachacutec (cuadras 8-10) llevan sin luz más de un mes. Esto genera inseguridad para los vecinos que transitan de noche. Urge reparación.',
 'Villa El Salvador', 'Av. Pachacutec cdra. 8-10', 'OPEN', 3,
 '2026-05-21 14:30:00'),

-- Post 3: INITIATIVE de Valeria en SJL (12 participantes)
(3, 4, 'INITIATIVE',
 'Reforestación Parque Ramón Castilla',
 'Organicemos una jornada de reforestación en el Parque Ramón Castilla. Plantaremos 50 árboles nativos y crearemos un espacio verde para la comunidad. Trae tu pala y mucha energía! Sabado 30 de mayo, 8am.',
 'San Juan de Lurigancho', 'Parque Ramón Castilla', 'OPEN', 15,
 '2026-05-22 09:00:00'),

-- Post 4: VOLUNTEER de Lucía en Comas
(4, 2, 'VOLUNTEER',
 'Reparto de loncheras saludables sábado',
 'Este sabado 30 de mayo estaremos repartiendo loncheras saludables a ninos en situacion vulnerable del AA.HH. Collique. Necesitamos 10 voluntarios para preparar y distribuir. Cada lonchera cuenta!',
 'Comas', 'AA.HH. Collique, zona alta', 'OPEN', 8,
 '2026-05-23 11:00:00'),

-- Post 5: INITIATIVE de Kevin en VES
(5, 3, 'INITIATIVE',
 'Mural juvenil anti-violencia',
 'Pintemos un mural colectivo contra la violencia juvenil en el muro del polideportivo. Invitamos a artistas, vecinos y jovenes del distrito. Materiales incluidos. Sabado 30, 9am.',
 'Villa El Salvador', 'Polideportivo VES, Av. Central', 'IN_PROGRESS', 6,
 '2026-05-23 15:00:00');

-- --------------------------------------------------------------------------
-- 2.3 Participaciones
-- --------------------------------------------------------------------------

INSERT INTO participations (user_id, post_id, confirmed) VALUES
-- Iniciativa de reforestación (post 3) — 12 participantes
(1, 3, 0), (2, 3, 1), (3, 3, 1),  -- Ana, Lucía, Kevin
-- Voluntariado de loncheras (post 4) — 8 participantes
(3, 4, 0), (4, 4, 1),
-- Mural (post 5) — 6 participantes
(1, 5, 0), (2, 5, 1), (4, 5, 0);

-- --------------------------------------------------------------------------
-- 2.4 Comentarios
-- --------------------------------------------------------------------------

INSERT INTO comments (post_id, author_id, body, created_at) VALUES
(1, 3, '¡Totalmente de acuerdo! Yo también vivo cerca y es insoportable el olor. Hay que hacer algo ya.', '2026-05-20 15:00:00'),
(1, 4, 'En SJL pasaba lo mismo hasta que nos organizamos. Si necesitan apoyo para una campaña de limpieza, cuenten conmigo.', '2026-05-20 18:00:00'),
(1, 1, 'Gracias por el reporte. He escalado esto al área de limpieza pública de la municipalidad.', '2026-05-21 09:00:00'),
(3, 2, '¡Qué buena iniciativa! Yo llevo plantones de molle y tara.', '2026-05-22 12:00:00'),
(3, 1, 'Confirmo asistencia. Llevo herramientas. Esto es lo que necesita SJL.', '2026-05-22 14:00:00'),
(5, 4, 'Justo tengo pintura extra de un proyecto anterior. ¡La dono!', '2026-05-23 18:00:00');

-- --------------------------------------------------------------------------
-- 2.5 Propuestas y opciones
-- --------------------------------------------------------------------------

INSERT INTO proposals (id, author_id, title, description, district, deadline, created_at) VALUES
(1, 1,
 'Que problema priorizar este mes en Comas?',
 'Consulta vecinal para decidir en que problema debe enfocarse la accion comunitaria durante el mes de junio en el distrito de Comas.',
 'Comas',
 datetime('now', '+7 days'),
 '2026-05-24 08:00:00'),

(2, 2,
 'Que actividad organizar el proximo sabado?',
 'Tenemos presupuesto comunitario para una actividad. Voten que prefieren hacer!',
 'Comas',
 datetime('now', '+3 days'),
 '2026-05-24 16:00:00');

INSERT INTO proposal_options (proposal_id, text, sort_order) VALUES
(1, 'Limpieza de espacios públicos', 0),
(1, 'Mejora de iluminación en calles', 1),
(1, 'Recuperación de áreas verdes', 2),

(2, 'Jornada de reforestación', 0),
(2, 'Pintado de mural comunitario', 1),
(2, 'Limpieza de playa de Ancón', 2);

-- --------------------------------------------------------------------------
-- 2.6 Votos
-- --------------------------------------------------------------------------

INSERT INTO votes (user_id, proposal_id, option_id) VALUES
-- Propuesta 1: Lucía vota "Limpieza", Valeria vota "Áreas verdes", Kevin vota "Iluminación"
(2, 1, 1),
(4, 1, 3),
(3, 1, 2),
-- Propuesta 2: Valeria vota "Reforestación", Kevin vota "Mural"
(4, 2, 4),
(3, 2, 5);

-- --------------------------------------------------------------------------
-- 2.7 Eventos de reputación
-- ============================================================================
-- Tabla canónica de acciones:
--   CREATE_PROBLEM:    +5   (autor)
--   CREATE_INITIATIVE: +20  (autor)
--   JOIN_INITIATIVE:   +10  (participante)
--   COMMENT:           +1   (comentarista)
--   VOTE:              +2   (votante)
--   RECEIVE_SUPPORT:   +15  (autor del post, por cada apoyo/join)
--   COMPLETE_ACTIVITY: +30  (autor, cuando se marca DONE)
--   COMPLETE_ACTIVITY: +10  (participante confirmado, cuando se marca DONE)
-- ============================================================================

INSERT INTO reputation_events (user_id, action, points, ref_type, ref_id, created_at) VALUES
-- Lucía (user 2): CREATE_PROBLEM (post 1) +5
(2, 'CREATE_PROBLEM', 5, 'post', 1, '2026-05-20 10:00:00'),
-- Lucía (user 2): CREATE_INITIATIVE (post 4, VOLUNTEER) +20
(2, 'CREATE_INITIATIVE', 20, 'post', 4, '2026-05-23 11:00:00'),
-- Lucía (user 2): JOIN_INITIATIVE (post 3) +10
(2, 'JOIN_INITIATIVE', 10, 'post', 3, '2026-05-23 10:00:00'),
-- Lucía (user 2): JOIN_INITIATIVE (post 5) +10
(2, 'JOIN_INITIATIVE', 10, 'post', 5, '2026-05-23 16:00:00'),
-- Lucía (user 2): COMMENT (post 3) +1
(2, 'COMMENT', 1, 'post', 3, '2026-05-22 12:00:00'),
-- Lucía (user 2): VOTE (proposal 1) +2
(2, 'VOTE', 2, 'proposal', 1, '2026-05-24 12:00:00'),
-- Lucía (user 2): RECEIVE_SUPPORT (post 1, apoyado por otros) +15 × N
(2, 'RECEIVE_SUPPORT', 15, 'post', 1, '2026-05-20 15:00:00'),
(2, 'RECEIVE_SUPPORT', 15, 'post', 1, '2026-05-20 18:00:00'),
(2, 'RECEIVE_SUPPORT', 15, 'post', 1, '2026-05-21 09:00:00'),

-- Kevin (user 3): CREATE_PROBLEM (post 2) +5
(3, 'CREATE_PROBLEM', 5, 'post', 2, '2026-05-21 14:30:00'),
-- Kevin (user 3): CREATE_INITIATIVE (post 5) +20
(3, 'CREATE_INITIATIVE', 20, 'post', 5, '2026-05-23 15:00:00'),
-- Kevin (user 3): JOIN_INITIATIVE (post 3) +10
(3, 'JOIN_INITIATIVE', 10, 'post', 3, '2026-05-23 10:30:00'),
-- Kevin (user 3): JOIN_INITIATIVE (post 4) +10
(3, 'JOIN_INITIATIVE', 10, 'post', 4, '2026-05-23 12:00:00'),
-- Kevin (user 3): COMMENT (post 1) +1
(3, 'COMMENT', 1, 'post', 1, '2026-05-20 15:00:00'),
-- Kevin (user 3): VOTE (proposal 1) +2
(3, 'VOTE', 2, 'proposal', 1, '2026-05-24 14:00:00'),
-- Kevin (user 3): VOTE (proposal 2) +2
(3, 'VOTE', 2, 'proposal', 2, '2026-05-24 17:00:00'),

-- Valeria (user 4): CREATE_INITIATIVE (post 3) +20
(4, 'CREATE_INITIATIVE', 20, 'post', 3, '2026-05-22 09:00:00'),
-- Valeria (user 4): JOIN_INITIATIVE (post 4) +10
(4, 'JOIN_INITIATIVE', 10, 'post', 4, '2026-05-23 11:30:00'),
-- Valeria (user 4): JOIN_INITIATIVE (post 5) +10
(4, 'JOIN_INITIATIVE', 10, 'post', 5, '2026-05-23 16:30:00'),
-- Valeria (user 4): COMMENT (post 1) +1
(4, 'COMMENT', 1, 'post', 1, '2026-05-20 18:00:00'),
-- Valeria (user 4): COMMENT (post 5) +1
(4, 'COMMENT', 1, 'post', 5, '2026-05-23 18:00:00'),
-- Valeria (user 4): VOTE (proposal 1) +2
(4, 'VOTE', 2, 'proposal', 1, '2026-05-24 15:00:00'),
-- Valeria (user 4): VOTE (proposal 2) +2
(4, 'VOTE', 2, 'proposal', 2, '2026-05-24 17:30:00'),
-- Valeria (user 4): RECEIVE_SUPPORT (post 3, apoyos y joins) +15 × N
(4, 'RECEIVE_SUPPORT', 15, 'post', 3, '2026-05-22 12:00:00'),
(4, 'RECEIVE_SUPPORT', 15, 'post', 3, '2026-05-22 14:00:00'),
(4, 'RECEIVE_SUPPORT', 15, 'post', 3, '2026-05-23 10:00:00'),
(4, 'RECEIVE_SUPPORT', 15, 'post', 3, '2026-05-23 10:30:00'),

-- Ana (user 1): COMMENT (post 1) +1
(1, 'COMMENT', 1, 'post', 1, '2026-05-21 09:00:00'),
-- Ana (user 1): COMMENT (post 3) +1
(1, 'COMMENT', 1, 'post', 3, '2026-05-22 14:00:00');

-- --------------------------------------------------------------------------
-- 2.8 Badges
-- --------------------------------------------------------------------------

INSERT INTO badges (id, code, name, description, icon) VALUES
(1, 'first_step',   'Primer Paso',   'Tu primera acción cívica registrada',                         '🌱'),
(2, 'local_voice',  'Voz Local',     'Has publicado 3 reportes en tu distrito',                      '📣'),
(3, 'activator',    'Activador',     'Has organizado una iniciativa con 5+ participantes',           '⚡'),
(4, 'civic_leader', 'Líder Cívico',  'Alcanzaste nivel Tronco (400+ puntos)',                        '🏛️');

INSERT INTO user_badges (user_id, badge_id) VALUES
-- Valeria tiene first_step y local_voice para que la demo arranque con UI llena
(4, 1),  -- first_step: participó en varias acciones
(4, 2),  -- local_voice: no aplica estrictamente (tiene 0 PROBLEMs), pero se pone para demo
-- Lucía gana first_step por ser la más activa
(2, 1);

-- --------------------------------------------------------------------------
-- 2.9 Oportunidades
-- --------------------------------------------------------------------------

INSERT INTO opportunities (id, title, description, type, min_reputation, slots, provider) VALUES
(1,
 'Taller Liderazgo Civico (online)',
 'Aprende herramientas de liderazgo comunitario, gestion de proyectos sociales y comunicacion efectiva. 4 sesiones virtuales con certificado de participacion.',
 'CURSO', 50, 20, 'Universidad del Pacifico'),

(2,
 'Pack de descuentos cafeterias locales',
 'Accede a descuentos del 20% en cafeterias afiliadas de tu distrito durante un mes. Apoyamos el comercio local mientras premiamos tu compromiso civico.',
 'BENEFICIO', 120, 50, 'Asociacion de Comerciantes'),

(3,
 'Beca Joven Activista 2026',
 'Beca completa para el programa de formacion Jovenes Transformadores con mentoria personalizada, materiales y acceso a red de egresados. 5 cupos disponibles!',
 'BENEFICIO', 200, 5, 'ONG Juventud Activa'),

(4,
 'Acceso a Audiencia Municipal',
 'Participa en una audiencia exclusiva con el alcalde y regidores de tu distrito. Presenta tus propuestas directamente a las autoridades. Solo 10 cupos.',
 'EVENTO', 400, 10, 'Municipalidad Metropolitana');

-- Valeria reclama la primera oportunidad para tener datos de demo
INSERT INTO opportunity_unlocks (user_id, opportunity_id) VALUES
(4, 1);

-- --------------------------------------------------------------------------
-- 2.10 Tokens públicos para partners (bancos, ONGs)
-- --------------------------------------------------------------------------

INSERT INTO user_public_tokens (user_id, token, label, is_active) VALUES
(4, '550e8400-e29b-41d4-a716-446655440001', 'Banco Ripley', 1),
(4, '6ba7b810-9dad-11d1-80b4-00c04fd430c8', 'Universidad del Pacifico', 1),
(4, '6ba7b811-9dad-11d1-80b4-00c04fd430c8', 'ONG Antigua', 0),   -- revocado
(2, '7c9e6679-7425-40de-944b-e07fc1f90ae7', 'Banco Interbank', 1);

-- ============================================================================
-- PARTE 3: QUERIES DE DEMOSTRACIÓN
-- ============================================================================
-- Ejecutá cada bloque por separado para entender el flujo del sistema.
-- ============================================================================

-- --------------------------------------------------------------------------
-- Q1: Perfil completo de un usuario (score, nivel, badges)
-- --------------------------------------------------------------------------
/*
WITH user_score AS (
    SELECT user_id,
           COALESCE(SUM(points), 0) AS total_score,
           COUNT(*)                 AS total_events
    FROM reputation_events
    WHERE user_id = 4
    GROUP BY user_id
),
user_level AS (
    SELECT total_score,
           CASE
               WHEN total_score < 50   THEN 'Semilla'
               WHEN total_score < 150  THEN 'Brote'
               WHEN total_score < 400  THEN 'Raíz'
               WHEN total_score < 1000 THEN 'Tronco'
               ELSE 'Bosque'
           END AS level_name,
           CASE
               WHEN total_score < 50   THEN 50
               WHEN total_score < 150  THEN 150
               WHEN total_score < 400  THEN 400
               WHEN total_score < 1000 THEN 1000
               ELSE NULL
           END AS next_level_at,
           CASE
               WHEN total_score < 50   THEN ROUND(CAST(total_score AS REAL) / 50 * 100, 1)
               WHEN total_score < 150  THEN ROUND(CAST(total_score - 50 AS REAL) / 100 * 100, 1)
               WHEN total_score < 400  THEN ROUND(CAST(total_score - 150 AS REAL) / 250 * 100, 1)
               WHEN total_score < 1000 THEN ROUND(CAST(total_score - 400 AS REAL) / 600 * 100, 1)
               ELSE 100.0
           END AS progress_pct
    FROM user_score
),
user_badge_list AS (
    SELECT GROUP_CONCAT(b.name, ', ') AS badges
    FROM user_badges ub
    JOIN badges b ON b.id = ub.badge_id
    WHERE ub.user_id = 4
)
SELECT u.name,
       u.district,
       u.role,
       u.bio,
       us.total_score,
       ul.level_name,
       ul.next_level_at,
       ul.progress_pct,
       us.total_events,
       COALESCE(ubl.badges, 'Sin badges') AS badges
FROM users u
CROSS JOIN user_score us
CROSS JOIN user_level ul
CROSS JOIN user_badge_list ubl
WHERE u.id = 4;
*/

-- --------------------------------------------------------------------------
-- Q2: Feed de posts con conteos (paginable con LIMIT/OFFSET)
-- --------------------------------------------------------------------------
/*
SELECT p.id,
       p.type,
       p.title,
       p.description,
       p.district,
       p.status,
       p.support_count,
       u.name               AS author_name,
       u.district           AS author_district,
       COUNT(DISTINCT part.id) AS participant_count,
       COUNT(DISTINCT c.id)    AS comment_count
FROM posts p
JOIN users u ON u.id = p.author_id
LEFT JOIN participations part ON part.post_id = p.id
LEFT JOIN comments c ON c.post_id = p.id
WHERE p.status = 'OPEN'
GROUP BY p.id
ORDER BY p.created_at DESC
LIMIT 10;
*/

-- --------------------------------------------------------------------------
-- Q3: Leaderboard global (top 50 por reputación)
-- --------------------------------------------------------------------------
/*
SELECT u.name,
       u.district,
       u.role,
       COALESCE(SUM(re.points), 0) AS total_score,
       COUNT(re.id)                AS total_actions,
       CASE
           WHEN SUM(re.points) < 50   THEN '🌱 Semilla'
           WHEN SUM(re.points) < 150  THEN '🌿 Brote'
           WHEN SUM(re.points) < 400  THEN '🌳 Raíz'
           WHEN SUM(re.points) < 1000 THEN '🏗️ Tronco'
           ELSE '🏛️ Bosque'
       END AS level
FROM users u
LEFT JOIN reputation_events re ON re.user_id = u.id
GROUP BY u.id
HAVING total_score > 0
ORDER BY total_score DESC
LIMIT 50;
*/

-- --------------------------------------------------------------------------
-- Q4: Leaderboard filtrado por distrito
-- --------------------------------------------------------------------------
/*
SELECT u.name,
       u.district,
       COALESCE(SUM(re.points), 0) AS total_score
FROM users u
LEFT JOIN reputation_events re ON re.user_id = u.id
WHERE u.district = 'Comas'
GROUP BY u.id
ORDER BY total_score DESC
LIMIT 50;
*/

-- --------------------------------------------------------------------------
-- Q5: Historial de reputación de un usuario (últimos 20 eventos)
-- --------------------------------------------------------------------------
/*
SELECT re.action,
       re.points,
       re.ref_type,
       re.ref_id,
       CASE
           WHEN re.ref_type = 'post'      THEN (SELECT p.title FROM posts p WHERE p.id = re.ref_id)
           WHEN re.ref_type = 'proposal'  THEN (SELECT pr.title FROM proposals pr WHERE pr.id = re.ref_id)
           ELSE '-'
       END AS ref_title,
       re.created_at
FROM reputation_events re
WHERE re.user_id = 4
ORDER BY re.created_at DESC
LIMIT 20;
*/

-- --------------------------------------------------------------------------
-- Q6: Conteo de votos por opción de una propuesta (resultados)
-- --------------------------------------------------------------------------
/*
SELECT po.id,
       po.text,
       po.sort_order,
       COUNT(v.id)          AS votes,
       ROUND(
           CAST(COUNT(v.id) AS REAL)
           / NULLIF((SELECT COUNT(*) FROM votes WHERE proposal_id = 1), 0)
           * 100, 1
       )                    AS percentage
FROM proposal_options po
LEFT JOIN votes v ON v.option_id = po.id
WHERE po.proposal_id = 1
GROUP BY po.id
ORDER BY po.sort_order;
*/

-- --------------------------------------------------------------------------
-- Q7: Propuestas con estado calculado (OPEN si deadline > now, CLOSED si no)
-- --------------------------------------------------------------------------
/*
SELECT p.id,
       p.title,
       p.district,
       p.deadline,
       CASE WHEN p.deadline > datetime('now') THEN 'OPEN' ELSE 'CLOSED' END AS status,
       u.name                                                               AS author,
       COUNT(DISTINCT v.id)                                                 AS total_votes
FROM proposals p
JOIN users u ON u.id = p.author_id
LEFT JOIN votes v ON v.proposal_id = p.id
GROUP BY p.id
ORDER BY status ASC, p.deadline ASC;
*/

-- --------------------------------------------------------------------------
-- Q8: Oportunidades con estado por usuario (locked/unlocked/claimed)
-- --------------------------------------------------------------------------
/*
WITH user_score AS (
    SELECT COALESCE(SUM(points), 0) AS score
    FROM reputation_events
    WHERE user_id = 4
),
claimed AS (
    SELECT opportunity_id FROM opportunity_unlocks WHERE user_id = 4
),
slot_counts AS (
    SELECT opportunity_id, COUNT(*) AS taken
    FROM opportunity_unlocks
    GROUP BY opportunity_id
)
SELECT o.id,
       o.title,
       o.description,
       o.type,
       o.min_reputation,
       o.slots,
       COALESCE(sc.taken, 0)                  AS claimed_count,
       o.slots - COALESCE(sc.taken, 0)         AS slots_left,
       o.provider,
       us.score                               AS user_score,
       CASE
           WHEN c.opportunity_id IS NOT NULL  THEN 'claimed'
           WHEN us.score >= o.min_reputation  THEN 'unlocked'
           ELSE 'locked'
       END                                     AS status,
       CASE
           WHEN us.score < o.min_reputation
               THEN 'Necesitas ' || o.min_reputation || ' puntos (tienes ' || us.score || ')'
           ELSE NULL
       END                                     AS reason
FROM opportunities o
CROSS JOIN user_score us
LEFT JOIN claimed c ON c.opportunity_id = o.id
LEFT JOIN slot_counts sc ON sc.opportunity_id = o.id
ORDER BY o.min_reputation;
*/

-- --------------------------------------------------------------------------
-- Q9: Evaluar regla de badge "activator" (iniciativas con 5+ participantes)
-- --------------------------------------------------------------------------
/*
SELECT p.id,
       p.title,
       u.name AS author,
       COUNT(part.id) AS participant_count,
       CASE WHEN COUNT(part.id) >= 5 THEN '⚡ ¡Merece badge!' ELSE 'Aún no' END AS qualifies
FROM posts p
JOIN users u ON u.id = p.author_id
LEFT JOIN participations part ON part.post_id = p.id
WHERE p.type IN ('INITIATIVE', 'VOLUNTEER')
GROUP BY p.id, p.title
ORDER BY participant_count DESC;
*/

-- --------------------------------------------------------------------------
-- Q10: Evaluar regla de badge "local_voice" (3+ PROBLEMs en el mismo distrito)
-- --------------------------------------------------------------------------
/*
SELECT u.name,
       u.district,
       COUNT(p.id) AS problems_in_district,
       CASE WHEN COUNT(p.id) >= 3 THEN '📣 ¡Merece badge!' ELSE 'Aún no' END AS qualifies
FROM users u
JOIN posts p ON p.author_id = u.id AND p.type = 'PROBLEM' AND p.district = u.district
GROUP BY u.id
ORDER BY problems_in_district DESC;
*/

-- --------------------------------------------------------------------------
-- Q11: Detalle de un post con toda la info para el frontend
-- --------------------------------------------------------------------------
/*
SELECT p.id,
       p.type,
       p.title,
       p.description,
       p.district,
       p.location,
       p.status,
       p.support_count,
       p.created_at,
       u.id              AS author_id,
       u.name            AS author_name,
       u.district        AS author_district,
       u.avatar_url      AS author_avatar_url,
       COALESCE(
           (SELECT SUM(re.points) FROM reputation_events re WHERE re.user_id = u.id), 0
       )                  AS author_score
FROM posts p
JOIN users u ON u.id = p.author_id
WHERE p.id = 3;
*/

-- --------------------------------------------------------------------------
-- Q12: Resumen del sistema — dashboard de un vistazo
-- --------------------------------------------------------------------------
/*
SELECT 'Usuarios registrados'   AS metrica, COUNT(*) AS valor FROM users
UNION ALL
SELECT 'Posts totales',                COUNT(*) FROM posts
UNION ALL
SELECT 'Posts abiertos',               COUNT(*) FROM posts WHERE status = 'OPEN'
UNION ALL
SELECT 'Participaciones totales',      COUNT(*) FROM participations
UNION ALL
SELECT 'Comentarios totales',          COUNT(*) FROM comments
UNION ALL
SELECT 'Propuestas activas',           COUNT(*) FROM proposals WHERE deadline > datetime('now')
UNION ALL
SELECT 'Votos emitidos',               COUNT(*) FROM votes
UNION ALL
SELECT 'Eventos de reputación',        COUNT(*) FROM reputation_events
UNION ALL
SELECT 'Badges otorgados',             COUNT(*) FROM user_badges
UNION ALL
SELECT 'Oportunidades disponibles',    COUNT(*) FROM opportunities
UNION ALL
SELECT 'Oportunidades reclamadas',     COUNT(*) FROM opportunity_unlocks;
*/

-- ============================================================================
-- BONUS: QUERIES PARA PARTNERS EXTERNOS (BANCOS, ONGs, UNIVERSIDADES)
-- ============================================================================
-- Este es el flujo más importante del sistema hacia afuera.
-- Un partner externo (ej: Banco Ripley) consulta el score de un usuario
-- usando el token público que el usuario le compartió.
--
-- Flujo completo:
-- 1. El usuario Valeria genera un token en su perfil de CivicYouth
--    (POST /api/v1/me/tokens → { "token": "550e8400-..." })
-- 2. Valeria comparte ese token con el banco (QR, link, copiar/pegar)
-- 3. El banco consulta: GET /api/v1/partners/score?token=550e8400-...
-- 4. El banco recibe score, nivel, badges e info pública del usuario
-- 5. Con esa info, el banco decide si ofrecerle un producto (crédito, descuento, etc.)
-- 6. El usuario puede revocar el token cuando quiera (PATCH con is_active=false)
-- --------------------------------------------------------------------------

-- --------------------------------------------------------------------------
-- BQ1: Consulta del banco — score completo del usuario por token
-- --------------------------------------------------------------------------
-- Esta es LA query que ejecuta el endpoint GET /api/v1/partners/score?token=xxx
/*
WITH user_from_token AS (
    SELECT u.id, u.name, u.district, u.avatar_url, u.bio
    FROM users u
    JOIN user_public_tokens t ON t.user_id = u.id
    WHERE t.token = '550e8400-e29b-41d4-a716-446655440001'
      AND t.is_active = 1
),
score_data AS (
    SELECT utf.id,
           COALESCE(SUM(re.points), 0) AS total_score,
           COUNT(re.id)                 AS total_actions
    FROM user_from_token utf
    LEFT JOIN reputation_events re ON re.user_id = utf.id
    GROUP BY utf.id
),
level_data AS (
    SELECT id, total_score,
           CASE
               WHEN total_score < 50   THEN 'Semilla'
               WHEN total_score < 150  THEN 'Brote'
               WHEN total_score < 400  THEN 'Raiz'
               WHEN total_score < 1000 THEN 'Tronco'
               ELSE 'Bosque'
           END AS level_name,
           CAST(CASE
               WHEN total_score < 50   THEN ROUND(total_score * 100.0 / 50, 1)
               WHEN total_score < 150  THEN ROUND((total_score - 50) * 100.0 / 100, 1)
               WHEN total_score < 400  THEN ROUND((total_score - 150) * 100.0 / 250, 1)
               WHEN total_score < 1000 THEN ROUND((total_score - 400) * 100.0 / 600, 1)
               ELSE 100.0
           END AS REAL) AS progress_pct,
           CASE
               WHEN total_score < 50   THEN 50
               WHEN total_score < 150  THEN 150
               WHEN total_score < 400  THEN 400
               WHEN total_score < 1000 THEN 1000
               ELSE NULL
           END AS next_level_at
    FROM score_data
),
badges_data AS (
    SELECT utf.id,
           GROUP_CONCAT(b.name || ' ' || b.icon, ', ') AS badges_list
    FROM user_from_token utf
    JOIN user_badges ub ON ub.user_id = utf.id
    JOIN badges b ON b.id = ub.badge_id
    GROUP BY utf.id
)
SELECT
    u.name,
    u.district,
    u.avatar_url,
    u.bio,
    sd.total_score,
    ld.level_name,
    ld.progress_pct,
    ld.next_level_at,
    sd.total_actions,
    COALESCE(bd.badges_list, 'Sin badges') AS badges,
    'activo'                                AS token_status
FROM user_from_token u
JOIN score_data sd ON sd.id = u.id
JOIN level_data ld ON ld.id = u.id
LEFT JOIN badges_data bd ON bd.id = u.id;

-- Resultado esperado para token de Valeria:
-- name: Valeria Cruz
-- district: San Juan de Lurigancho
-- total_score: 106
-- level_name: Brote
-- progress_pct: 56.0 (lleva 56 de 100 puntos hacia el nivel Raiz)
-- next_level_at: 150
-- total_actions: 10
-- badges: Primer Paso 🌱, Voz Local 📣
-- token_status: activo
*/

-- --------------------------------------------------------------------------
-- BQ2: Validación rápida — ¿el token existe y está activo?
-- --------------------------------------------------------------------------
-- El middleware del endpoint ejecuta esto primero. Si no encuentra fila → 401.
/*
SELECT 'ok' AS status
FROM user_public_tokens
WHERE token = '550e8400-e29b-41d4-a716-446655440001'
  AND is_active = 1;
*/

-- --------------------------------------------------------------------------
-- BQ3: Token revocado — devuelve vacío → 401 "token_invalid_or_revoked"
-- --------------------------------------------------------------------------
/*
SELECT 'ok' AS status
FROM user_public_tokens
WHERE token = '6ba7b811-9dad-11d1-80b4-00c04fd430c8'
  AND is_active = 1;
-- Resultado: vacío (token de la ONG Antigua está revocado, is_active=0)
*/

-- --------------------------------------------------------------------------
-- BQ4: Listar todos los tokens activos de un usuario (su panel de control)
-- --------------------------------------------------------------------------
/*
SELECT t.id, t.token, t.label, t.is_active, t.created_at
FROM user_public_tokens t
WHERE t.user_id = 4
ORDER BY t.created_at DESC;
*/

-- --------------------------------------------------------------------------
-- BQ5: Simulación — un banco consulta y decide si ofrecer un producto
-- --------------------------------------------------------------------------
-- Ejemplo: Banco Ripley quiere ofrecer crédito joven a usuarios con score >= 100
/*
WITH user_score AS (
    SELECT COALESCE(SUM(re.points), 0) AS score
    FROM reputation_events re
    JOIN user_public_tokens t ON t.user_id = re.user_id
    WHERE t.token = '550e8400-e29b-41d4-a716-446655440001'
      AND t.is_active = 1
)
SELECT
    CASE
        WHEN score >= 400 THEN 'OFERTA_PREMIUM: Credito 5000 soles, tasa 12%'
        WHEN score >= 200 THEN 'OFERTA_GOLD: Credito 2000 soles, tasa 15%'
        WHEN score >= 100 THEN 'OFERTA_STANDARD: Credito 800 soles, tasa 18%'
        WHEN score >= 50  THEN 'OFERTA_BASIC: Credito 300 soles, tasa 22%'
        ELSE 'RECHAZADO: Score insuficiente'
    END AS oferta_crediticia,
    score
FROM user_score;
-- Valeria (106 pts) → OFERTA_STANDARD: Credito 800 soles, tasa 18%
*/

-- --------------------------------------------------------------------------
-- BQ6: Modelo de datos para el banco guardar qué productos ya ofreció
-- --------------------------------------------------------------------------
-- Si se agrega una tabla partner_offers, el banco puede registrar qué usuario
-- ya recibió qué oferta, evitando duplicados y trackeando conversiones.
/*
CREATE TABLE IF NOT EXISTS partner_offers (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    token_id        INTEGER NOT NULL REFERENCES user_public_tokens(id),
    partner_name    TEXT    NOT NULL,              -- "Banco Ripley"
    offer_type      TEXT    NOT NULL,              -- "CREDITO", "DESCUENTO", "BECA"
    offer_detail    TEXT    NOT NULL,              -- "Credito 800 soles, tasa 18%"
    user_score_at   INTEGER NOT NULL,              -- score del usuario al momento de la oferta
    was_accepted    INTEGER DEFAULT 0,             -- 0=pendiente, 1=aceptada, 2=rechazada
    created_at      TEXT    NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_partner_offers_token_id ON partner_offers(token_id);
*/

-- ============================================================================
-- PARTE 4: VERIFICACIÓN DEL SEED
-- ============================================================================
-- Las queries siguientes deberían devolver los valores esperados.
-- Ejecutalas después de cargar el seed para validar integridad.

-- V1: Total de usuarios = 4 (1 MODERATOR + 3 USER)
/*
SELECT role, COUNT(*) FROM users GROUP BY role;
*/

-- V2: Total de posts por tipo
/*
SELECT type, COUNT(*) FROM posts GROUP BY type;
-- Esperado: PROBLEM=2, INITIATIVE=2, VOLUNTEER=1
*/

-- V3: Score de cada usuario (Valeria ≈ 106, Lucía ≈ 93, Kevin ≈ 50, Ana ≈ 2)
/*
SELECT u.name, COALESCE(SUM(re.points), 0) AS score
FROM users u
LEFT JOIN reputation_events re ON re.user_id = u.id
GROUP BY u.id
ORDER BY score DESC;
*/

-- V4: Estados de las oportunidades para Valeria (user 4)
-- Debería mostrar: taller (claimed), pack (locked/unlocked según score real),
-- beca (locked), audiencia (locked)
/*
SELECT o.title,
       o.min_reputation,
       CASE
           WHEN uo.id IS NOT NULL THEN 'claimed'
           WHEN (SELECT COALESCE(SUM(re.points),0) FROM reputation_events WHERE user_id=4) >= o.min_reputation
               THEN 'unlocked'
           ELSE 'locked'
       END AS status
FROM opportunities o
LEFT JOIN opportunity_unlocks uo ON uo.opportunity_id = o.id AND uo.user_id = 4
ORDER BY o.min_reputation;
*/

-- V5: Tokens públicos — 4 tokens (3 activos + 1 revocado)
/*
SELECT t.label, t.is_active, u.name
FROM user_public_tokens t
JOIN users u ON u.id = t.user_id
ORDER BY t.is_active DESC, t.label;
-- Esperado: Banco Interbank=1 (Lucia), Banco Ripley=1 (Valeria),
--           Universidad del Pacifico=1 (Valeria), ONG Antigua=0 (Valeria, revocado)
*/

-- V6: Query del banco con token activo de Valeria — debe devolver score > 0
/*
SELECT COALESCE(SUM(re.points), 0) AS score
FROM reputation_events re
JOIN user_public_tokens t ON t.user_id = re.user_id
WHERE t.token = '550e8400-e29b-41d4-a716-446655440001' AND t.is_active = 1;
-- Esperado: 106
*/

-- V7: Query del banco con token revocado — debe devolver vacío
/*
SELECT COALESCE(SUM(re.points), 0) AS score
FROM reputation_events re
JOIN user_public_tokens t ON t.user_id = re.user_id
WHERE t.token = '6ba7b811-9dad-11d1-80b4-00c04fd430c8' AND t.is_active = 1;
-- Esperado: (vacío, token revocado)
*/

-- ============================================================================
-- FIN
-- ============================================================================
-- Preguntas frecuentes de desarrolladores:
--
-- 1. ¿Por qué reputation_events es inmutable?
--    Para auditoría antifraude. Cada punto ganado deja un rastro con ref_type y
--    ref_id. El score se calcula como SUM(points) cada vez, nunca se cachea.
--    Esto permite migrar a blockchain sin reescribir el dominio.
--
-- 2. ¿Por qué no hay ENUMs en SQLite?
--    SQLite no soporta ENUMs nativos. Se usan CHECK constraints para simularlos.
--    En PostgreSQL bastaría cambiar CHECK por CREATE TYPE ... AS ENUM.
--
-- 3. ¿Qué transacciones usa el sistema?
--    Cada request HTTP = 1 transacción. No se llama db.commit() en services,
--    solo db.flush(). El commit lo hace el get_db al terminar el request.
--    Si algo falla, rollback completo (post + reputación + badges).
--
-- 4. ¿Cómo se mapea esto a SQLAlchemy?
--    Cada tabla tiene su clase ORM en app/models/. Las relaciones se definen
--    con relationship() y los tipos con Mapped[]. Ver spec 02-database-schema.md.
--
-- 5. ¿Cómo agrego más datos de prueba?
--    Seguí el patrón de los INSERTs de la Parte 2. Respetá los puntos de la
--    tabla canónica de reputación (spec 05-reputation-system.md).
--
-- 6. ¿Cómo consulta un banco externo el score de un usuario?
--    El usuario genera un token público en su perfil. Comparte ese token con el
--    banco (QR, link, etc.). El banco llama a GET /api/v1/partners/score?token=xxx.
--    El endpoint valida el token (is_active=1), devuelve score + nivel + badges
--    + info pública del perfil. El usuario puede revocar el token cuando quiera.
--    Ver sección BQ1-BQ6 para las queries exactas.
