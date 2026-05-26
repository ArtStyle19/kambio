import logging

from sqlalchemy.orm import Session

from app.database.base import Base
from app.database.session import engine, SessionLocal

logger = logging.getLogger(__name__)


def init_db() -> None:
    import app.models  # noqa: F401 — registers all models with metadata

    logger.info("Creating database tables...")
    Base.metadata.create_all(bind=engine)

    with SessionLocal() as db:
        _seed_if_empty(db)


def _seed_if_empty(db: Session) -> None:
    from app.models.user import User
    count = db.query(User).count()
    if count > 0:
        logger.info("Database already seeded, skipping.")
        return
    logger.info("Seeding database with demo data...")
    from app.database.seed import run
    run(db)
    db.commit()
    logger.info("Seed complete.")
