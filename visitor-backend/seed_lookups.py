from sqlalchemy import func, select
from sqlalchemy.orm import Session
from app.database.base import Base
from app.database.session import SessionLocal, engine
from app.models.lookup import AccountSource, IndustryType

INDUSTRY_TYPE_SEED = [
    "AGRICULTURE & FOOD",
    "AUTOMATION",
    "AUTOMOBILE",
    "CERAMIC & TILES",
    "CONSULTANT",
    "CONTRACTOR",
    "DAIRY",
    "DATA CENTER",
    "ENERGY",
    "ENGINEERING",
    "FERTILIZER",
    "GOVERNMENT",
    "HOTELS & HOSPITAL",
    "INFRASTRUCTURE",
    "INSTITUTES",
    "IT / COMMERCIAL",
    "OIL & GAS",
    "OTHER",
    "PAINT / CHEMICAL",
    "PAPER, PRINTING & PACKAGING",
    "PHARMACEUTICAL & HEALTH CARE",
    "PORTS / AIR PORTS",
    "POWER GENERATION",
    "POWER SECTOR",
    "RESIDENTIAL",
    "SIEMENS",
    "SOLAR",
    "STEEL / METAL/TUBE/GLASS",
    "TEXTILE",
    "WATER SAGMENT",
]

ACCOUNT_SOURCE_SEED = [
    "CALL",
    "E-MAIL",
    "Internal",
    "SOCIAL MEDIA",
    "Website",
]


def _seed_table(db: Session, model: type, names: list[str], other_last: bool = False) -> int:
    inserted = 0
    for idx, name in enumerate(names, start=1):
        exists = db.scalar(
            select(model).where(func.lower(func.trim(model.name)) == name.lower())
        )
        if exists is None:
            sort_val = 9999 if (other_last and name.upper() == "OTHER") else idx
            db.add(model(name=name, is_active=True, sort_order=sort_val))
            inserted += 1
    db.commit()
    return inserted


def seed_lookups(db: Session) -> dict[str, int]:
    """Idempotently seed industry_types and account_sources."""
    ind_inserted = _seed_table(db, IndustryType, INDUSTRY_TYPE_SEED, other_last=True)
    src_inserted = _seed_table(db, AccountSource, ACCOUNT_SOURCE_SEED, other_last=False)
    return {"industry_types": ind_inserted, "account_sources": src_inserted}


if __name__ == "__main__":
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as session:
        counts = seed_lookups(session)
        print(f"Seed complete: {counts}")
