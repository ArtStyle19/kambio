"""
Seed inicial — datos demo para que la UI se vea viva desde el primer arranque.
Cuentas de demo: password = demo1234 para todas.
"""

from datetime import datetime, timedelta

from sqlalchemy.orm import Session

from app.core.security import hash_password
from app.models.enums import (
    OpportunityType,
    PartnerTier,
    PostStatus,
    PostType,
    ReputationAction,
    UserRole,
)
from app.models.opportunity import Opportunity, OpportunityUnlock
from app.models.partner import Partner, PartnerQueryLog
from app.models.post import Comment, Participation, Post
from app.models.proposal import Proposal, ProposalOption, Vote
from app.models.reputation import Badge, ReputationEvent, UserBadge
from app.models.user import User

DEMO_PASSWORD = hash_password("demo1234")


def run(db: Session) -> None:
    # ─── Badges ───────────────────────────────────────────────────────────────
    badges = {
        "first_step": Badge(
            code="first_step",
            name="Primer Paso",
            description="Tu primera acción cívica registrada",
            icon="🌱",
        ),
        "local_voice": Badge(
            code="local_voice",
            name="Voz Local",
            description="Has publicado 3 reportes en tu distrito",
            icon="📣",
        ),
        "activator": Badge(
            code="activator",
            name="Activador",
            description="Has organizado una iniciativa con 5+ participantes",
            icon="⚡",
        ),
        "civic_leader": Badge(
            code="civic_leader",
            name="Líder Cívico",
            description="Alcanzaste nivel Tronco (400+ puntos)",
            icon="🏛️",
        ),
    }
    for b in badges.values():
        db.add(b)
    db.flush()

    # ─── Usuarios ─────────────────────────────────────────────────────────────
    mod = User(
        email="mod@civic.pe",
        password_hash=DEMO_PASSWORD,
        name="Ana Moderadora",
        district="Miraflores",
        role=UserRole.MODERATOR,
        bio="Moderadora de la plataforma CivicYouth.",
    )
    lucia = User(
        email="lucia@civic.pe",
        password_hash=DEMO_PASSWORD,
        name="Lucía Quispe",
        district="Comas",
        bio="Activista vecinal en Comas. Luchando por parques limpios.",
    )
    kevin = User(
        email="kevin@civic.pe",
        password_hash=DEMO_PASSWORD,
        name="Kevin Ramos",
        district="Villa El Salvador",
        bio="Artista urbano comprometido con la comunidad de VES.",
    )
    valeria = User(
        email="valeria@civic.pe",
        password_hash=DEMO_PASSWORD,
        name="Valeria Cruz",
        district="San Juan de Lurigancho",
        bio="Estudiante de derecho. Creo en la participación joven como cambio real.",
    )
    for u in (mod, lucia, kevin, valeria):
        db.add(u)
    db.flush()

    # ─── Posts ────────────────────────────────────────────────────────────────
    now = datetime.utcnow()

    p_lucia_basura = Post(
        author_id=lucia.id,
        type=PostType.PROBLEM,
        title="Acumulación de basura en parque Las Lomas",
        description="El parque Las Lomas lleva 3 semanas sin recojo de basura. Los vecinos están hartos y los niños no pueden jugar. Necesitamos que la municipalidad de Comas actúe ya.",
        district="Comas",
        location="Parque Las Lomas, Comas",
        status=PostStatus.OPEN,
        created_at=now - timedelta(days=5),
    )
    p_kevin_postes = Post(
        author_id=kevin.id,
        type=PostType.PROBLEM,
        title="Postes sin luz en Av. Pachacutec",
        description="Más de 8 postes de alumbrado están fundidos en la Av. Pachacutec. La inseguridad aumentó notablemente en las noches. Ya hicimos la denuncia pero no hay respuesta.",
        district="Villa El Salvador",
        location="Av. Pachacutec, tramo cuadras 12-20",
        status=PostStatus.IN_PROGRESS,
        created_at=now - timedelta(days=7),
    )
    p_valeria_parques = Post(
        author_id=valeria.id,
        type=PostType.PROBLEM,
        title="Parques descuidados en SJL — ¡Necesitamos acción!",
        description="Los parques del sector Las Flores llevan meses sin mantenimiento. Pasto crecido, juegos rotos, basura acumulada. Los niños del barrio no tienen dónde jugar de forma segura.",
        district="San Juan de Lurigancho",
        location="Sector Las Flores, SJL",
        status=PostStatus.OPEN,
        created_at=now - timedelta(days=10),
    )
    p_valeria_contaminacion = Post(
        author_id=valeria.id,
        type=PostType.PROBLEM,
        title="Contaminación del río Rímac en zona SJL",
        description="Empresas informales están arrojando residuos directamente al río Rímac a la altura de SJL. El olor es insoportable y el agua ya no es segura. Necesitamos que la OEFA intervenga.",
        district="San Juan de Lurigancho",
        location="Margen del río Rímac, altura SJL",
        status=PostStatus.OPEN,
        created_at=now - timedelta(days=12),
    )
    p_valeria_ciclovias = Post(
        author_id=valeria.id,
        type=PostType.PROBLEM,
        title="Falta de ciclovías en SJL — ciudad para todos",
        description="SJL es uno de los distritos más grandes de Lima pero tiene casi cero ciclovías. Más de 30,000 ciclistas arriesgan su vida diariamente. Exigimos un plan de infraestructura ciclista.",
        district="San Juan de Lurigancho",
        location="Av. Próceres, SJL",
        status=PostStatus.OPEN,
        created_at=now - timedelta(days=14),
    )
    p_valeria_reforestacion = Post(
        author_id=valeria.id,
        type=PostType.INITIATIVE,
        title="Reforestación Parque Ramón Castilla — ¡Únete!",
        description="Este sábado plantaremos 50 árboles nativos en el Parque Ramón Castilla con apoyo de la ONG Verde Lima. Trae guantes y muchas ganas. Habrá refrigerio para todos los voluntarios.",
        district="San Juan de Lurigancho",
        location="Parque Ramón Castilla, Av. Próceres 1450, SJL",
        status=PostStatus.OPEN,
        support_count=18,
        created_at=now - timedelta(days=3),
    )
    p_lucia_loncheras = Post(
        author_id=lucia.id,
        type=PostType.VOLUNTEER,
        title="Reparto de loncheras saludables — Sábado 8am",
        description="Junto al comedor popular Santa Rosa repartiremos 200 loncheras a niños de la zona. Necesitamos 15 voluntarios. Se requiere disponibilidad desde las 7am para el armado.",
        district="Comas",
        location="Comedor Popular Santa Rosa, Comas",
        status=PostStatus.OPEN,
        support_count=9,
        created_at=now - timedelta(days=2),
    )
    p_kevin_mural = Post(
        author_id=kevin.id,
        type=PostType.INITIATIVE,
        title="Mural juvenil anti-violencia — ¡Arte con propósito!",
        description="Pintaremos un mural colectivo de 20 metros en la pared del colegio Tupac Amaru II. Tema: 'La juventud de VES construye su futuro'. Artistas, diseñadores y cualquier persona con ganas son bienvenidos.",
        district="Villa El Salvador",
        location="IE Tupac Amaru II, VES",
        status=PostStatus.OPEN,
        support_count=24,
        created_at=now - timedelta(days=1),
    )

    for p in (
        p_lucia_basura, p_kevin_postes, p_valeria_parques, p_valeria_contaminacion,
        p_valeria_ciclovias, p_valeria_reforestacion, p_lucia_loncheras, p_kevin_mural,
    ):
        db.add(p)
    db.flush()

    # ─── Participaciones ──────────────────────────────────────────────────────
    participations = [
        Participation(user_id=lucia.id, post_id=p_valeria_reforestacion.id, confirmed=True),
        Participation(user_id=kevin.id, post_id=p_valeria_reforestacion.id, confirmed=True),
        Participation(user_id=mod.id, post_id=p_valeria_reforestacion.id, confirmed=False),
        Participation(user_id=valeria.id, post_id=p_lucia_loncheras.id, confirmed=True),
        Participation(user_id=kevin.id, post_id=p_lucia_loncheras.id, confirmed=True),
        Participation(user_id=valeria.id, post_id=p_kevin_mural.id, confirmed=False),
    ]
    for part in participations:
        db.add(part)
    db.flush()

    # ─── Comentarios ──────────────────────────────────────────────────────────
    comments_data = [
        (lucia.id, p_valeria_reforestacion.id, "¡Me apunto! Llevo mis guantes y algunas plantas que tengo en casa 🌿"),
        (kevin.id, p_valeria_reforestacion.id, "Excelente iniciativa. Voy con mi grupo del colegio. ¿Llevamos palas?"),
        (mod.id, p_valeria_reforestacion.id, "Iniciativa validada. Excelente organización Valeria 👏"),
        (valeria.id, p_lucia_basura.id, "Esto pasa en muchos parques de Lima. ¡Mucho ánimo! Te apoyo."),
        (kevin.id, p_kevin_mural.id, "¿Alguien tiene experiencia con pintura de base? Necesitamos preparar la pared antes del sábado."),
        (lucia.id, p_kevin_mural.id, "Yo tengo contacto con una ferretería que puede donar materiales. Los llamo mañana."),
    ]
    for author_id, post_id, body in comments_data:
        db.add(Comment(author_id=author_id, post_id=post_id, body=body))
    db.flush()

    # ─── Propuestas ───────────────────────────────────────────────────────────
    prop1 = Proposal(
        author_id=mod.id,
        title="¿Qué problema priorizar este mes en Comas?",
        description="Vota por el problema comunitario que debería tener atención prioritaria este mes. Los resultados serán presentados a la municipalidad de Comas.",
        district="Comas",
        deadline=now + timedelta(days=7),
        created_at=now - timedelta(days=2),
    )
    prop2 = Proposal(
        author_id=valeria.id,
        title="¿Qué actividad organizar en SJL el próximo fin de semana?",
        description="La comunidad de SJL necesita decidir en qué invertir la energía del próximo sábado. ¡Tu voto cuenta!",
        district="San Juan de Lurigancho",
        deadline=now + timedelta(days=5),
        created_at=now - timedelta(days=1),
    )
    db.add(prop1)
    db.add(prop2)
    db.flush()

    # Opciones propuesta 1
    opt1_a = ProposalOption(proposal_id=prop1.id, text="Limpieza de parques y áreas verdes", order=0)
    opt1_b = ProposalOption(proposal_id=prop1.id, text="Mejora de alumbrado público", order=1)
    opt1_c = ProposalOption(proposal_id=prop1.id, text="Seguridad vecinal", order=2)
    # Opciones propuesta 2
    opt2_a = ProposalOption(proposal_id=prop2.id, text="Reforestación comunitaria", order=0)
    opt2_b = ProposalOption(proposal_id=prop2.id, text="Mural artístico juvenil", order=1)
    opt2_c = ProposalOption(proposal_id=prop2.id, text="Feria de emprendedores jóvenes", order=2)
    for opt in (opt1_a, opt1_b, opt1_c, opt2_a, opt2_b, opt2_c):
        db.add(opt)
    db.flush()

    # Votos
    votes_data = [
        (valeria.id, prop1.id, opt1_a.id),
        (kevin.id, prop1.id, opt1_b.id),
        (lucia.id, prop1.id, opt1_a.id),
        (mod.id, prop1.id, opt1_c.id),
        (lucia.id, prop2.id, opt2_a.id),
        (kevin.id, prop2.id, opt2_b.id),
    ]
    for user_id, proposal_id, option_id in votes_data:
        db.add(Vote(user_id=user_id, proposal_id=proposal_id, option_id=option_id))
    db.flush()

    # ─── Oportunidades ────────────────────────────────────────────────────────
    opportunities = [
        Opportunity(
            title="Taller Liderazgo Cívico (online)",
            description="Aprende técnicas de liderazgo, comunicación y organización comunitaria en este taller virtual de 4 semanas, diseñado especialmente para jóvenes activistas peruanos.",
            type=OpportunityType.CURSO,
            min_reputation=50,
            slots=20,
            provider="Municipalidad de Lima — Área Juventud",
        ),
        Opportunity(
            title="Pack de descuentos en cafeterías aliadas",
            description="Accede a descuentos del 20% en 15 cafeterías de Lima asociadas al programa CivicYouth. Válido por 3 meses. ¡Tu impacto tiene beneficios reales!",
            type=OpportunityType.BENEFICIO,
            min_reputation=120,
            slots=50,
            provider="Red de Cafeterías Lima Joven",
        ),
        Opportunity(
            title="Beca Joven Activista 2026",
            description="Beca de S/ 1,500 para jóvenes líderes comunitarios que quieran realizar un proyecto de impacto social en su distrito. Incluye mentoría de expertos.",
            type=OpportunityType.BENEFICIO,
            min_reputation=200,
            slots=5,
            provider="Fundación Perú Joven",
        ),
        Opportunity(
            title="Acceso a Audiencia Municipal",
            description="Cupo para participar en la próxima audiencia pública del Concejo Municipal de Lima. Presenta tu propuesta ante autoridades distritales y funcionarios de la municipalidad.",
            type=OpportunityType.EVENTO,
            min_reputation=400,
            slots=10,
            provider="Municipalidad Metropolitana de Lima",
        ),
    ]
    for opp in opportunities:
        db.add(opp)
    db.flush()

    # ─── Reputation Events ────────────────────────────────────────────────────
    # Valeria: ~74 puntos (nivel Brote) + badges first_step + local_voice
    valeria_events = [
        ReputationEvent(user_id=valeria.id, action=ReputationAction.CREATE_PROBLEM, points=5, ref_type="post", ref_id=p_valeria_parques.id),
        ReputationEvent(user_id=valeria.id, action=ReputationAction.CREATE_PROBLEM, points=5, ref_type="post", ref_id=p_valeria_contaminacion.id),
        ReputationEvent(user_id=valeria.id, action=ReputationAction.CREATE_PROBLEM, points=5, ref_type="post", ref_id=p_valeria_ciclovias.id),
        ReputationEvent(user_id=valeria.id, action=ReputationAction.CREATE_INITIATIVE, points=20, ref_type="post", ref_id=p_valeria_reforestacion.id),
        ReputationEvent(user_id=valeria.id, action=ReputationAction.RECEIVE_SUPPORT, points=15, ref_type="post", ref_id=p_valeria_reforestacion.id),
        ReputationEvent(user_id=valeria.id, action=ReputationAction.RECEIVE_SUPPORT, points=15, ref_type="post", ref_id=p_valeria_reforestacion.id),
        ReputationEvent(user_id=valeria.id, action=ReputationAction.COMMENT, points=1, ref_type="post", ref_id=p_lucia_basura.id),
        ReputationEvent(user_id=valeria.id, action=ReputationAction.VOTE, points=2, ref_type="proposal", ref_id=prop1.id),
        ReputationEvent(user_id=valeria.id, action=ReputationAction.JOIN_INITIATIVE, points=10, ref_type="post", ref_id=p_lucia_loncheras.id),
        ReputationEvent(user_id=valeria.id, action=ReputationAction.JOIN_INITIATIVE, points=10, ref_type="post", ref_id=p_kevin_mural.id),
    ]
    # Lucía: ~62 puntos (nivel Brote)
    lucia_events = [
        ReputationEvent(user_id=lucia.id, action=ReputationAction.CREATE_PROBLEM, points=5, ref_type="post", ref_id=p_lucia_basura.id),
        ReputationEvent(user_id=lucia.id, action=ReputationAction.CREATE_INITIATIVE, points=20, ref_type="post", ref_id=p_lucia_loncheras.id),
        ReputationEvent(user_id=lucia.id, action=ReputationAction.RECEIVE_SUPPORT, points=15, ref_type="post", ref_id=p_lucia_loncheras.id),
        ReputationEvent(user_id=lucia.id, action=ReputationAction.RECEIVE_SUPPORT, points=15, ref_type="post", ref_id=p_lucia_loncheras.id),
        ReputationEvent(user_id=lucia.id, action=ReputationAction.JOIN_INITIATIVE, points=10, ref_type="post", ref_id=p_valeria_reforestacion.id),
        ReputationEvent(user_id=lucia.id, action=ReputationAction.COMMENT, points=1, ref_type="post", ref_id=p_valeria_reforestacion.id),
        ReputationEvent(user_id=lucia.id, action=ReputationAction.COMMENT, points=1, ref_type="post", ref_id=p_kevin_mural.id),
        ReputationEvent(user_id=lucia.id, action=ReputationAction.VOTE, points=2, ref_type="proposal", ref_id=prop1.id),
        ReputationEvent(user_id=lucia.id, action=ReputationAction.VOTE, points=2, ref_type="proposal", ref_id=prop2.id),
    ]
    # Kevin: ~47 puntos (Semilla alto)
    kevin_events = [
        ReputationEvent(user_id=kevin.id, action=ReputationAction.CREATE_PROBLEM, points=5, ref_type="post", ref_id=p_kevin_postes.id),
        ReputationEvent(user_id=kevin.id, action=ReputationAction.CREATE_INITIATIVE, points=20, ref_type="post", ref_id=p_kevin_mural.id),
        ReputationEvent(user_id=kevin.id, action=ReputationAction.RECEIVE_SUPPORT, points=15, ref_type="post", ref_id=p_kevin_mural.id),
        ReputationEvent(user_id=kevin.id, action=ReputationAction.JOIN_INITIATIVE, points=10, ref_type="post", ref_id=p_valeria_reforestacion.id),
        ReputationEvent(user_id=kevin.id, action=ReputationAction.COMMENT, points=1, ref_type="post", ref_id=p_valeria_reforestacion.id),
        ReputationEvent(user_id=kevin.id, action=ReputationAction.COMMENT, points=1, ref_type="post", ref_id=p_kevin_mural.id),
        ReputationEvent(user_id=kevin.id, action=ReputationAction.VOTE, points=2, ref_type="proposal", ref_id=prop1.id),
        ReputationEvent(user_id=kevin.id, action=ReputationAction.VOTE, points=2, ref_type="proposal", ref_id=prop2.id),
    ]
    # Mod: 10 puntos
    mod_events = [
        ReputationEvent(user_id=mod.id, action=ReputationAction.VOTE, points=2, ref_type="proposal", ref_id=prop1.id),
        ReputationEvent(user_id=mod.id, action=ReputationAction.COMMENT, points=1, ref_type="post", ref_id=p_valeria_reforestacion.id),
    ]

    for ev in (*valeria_events, *lucia_events, *kevin_events, *mod_events):
        db.add(ev)
    db.flush()

    # ─── Badges iniciales ─────────────────────────────────────────────────────
    # Valeria: first_step + local_voice (3 problems en SJL)
    db.add(UserBadge(user_id=valeria.id, badge_id=badges["first_step"].id))
    db.add(UserBadge(user_id=valeria.id, badge_id=badges["local_voice"].id))
    # Lucía: first_step
    db.add(UserBadge(user_id=lucia.id, badge_id=badges["first_step"].id))
    # Kevin: first_step
    db.add(UserBadge(user_id=kevin.id, badge_id=badges["first_step"].id))
    db.flush()

    # Oportunidad ya reclamada por Valeria (tiene 88 pts > 50 requeridos)
    db.add(OpportunityUnlock(user_id=valeria.id, opportunity_id=opportunities[0].id))
    db.flush()

    # ─── Partners ──────────────────────────────────────────────────────────────
    bcp = Partner(
        name="BCP",
        slug="bcp",
        api_key_hash=hash_password("pk_demo_bcp_1234567890"),
        contact_email="api@bcp.pe",
        tier=PartnerTier.BANK,
        description="Banco de Crédito del Perú — aliado estratégico de inclusión financiera juvenil.",
    )
    interbank = Partner(
        name="Interbank",
        slug="interbank",
        api_key_hash=hash_password("pk_demo_interbank_1234567890"),
        contact_email="api@interbank.pe",
        tier=PartnerTier.BANK,
        description="Banco Internacional del Perú — impulsando oportunidades para jóvenes.",
    )
    bbva = Partner(
        name="BBVA",
        slug="bbva",
        api_key_hash=hash_password("pk_demo_bbva_1234567890"),
        contact_email="api@bbva.pe",
        tier=PartnerTier.BANK,
        description="BBVA Perú — comprometido con el desarrollo juvenil y la innovación financiera.",
    )
    for p in (bcp, interbank, bbva):
        db.add(p)
    db.flush()

    # ─── Sample Query Logs (BCP consultó a Valeria 3 veces) ───────────────────
    for days_ago in (3, 1, 0):
        db.add(
            PartnerQueryLog(
                partner_id=bcp.id,
                user_id=valeria.id,
                endpoint="/users/4/reputation",
                result_status="ok",
                queried_at=now - timedelta(days=days_ago),
            )
        )
    db.flush()
