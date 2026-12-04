from typing import Optional, Type
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.lookup import AccountSource, IndustryType
from app.schemas.lookup import LookupCreate, LookupOut, LookupUpdate


def create_lookup_router(
    model: Type,
    tag: str,
    keep_other_last: bool = False,
) -> APIRouter:
    router = APIRouter(tags=[tag])

    @router.get("", response_model=list[LookupOut])
    def list_items(
        q: Optional[str] = Query(default=None, description="Case-insensitive search"),
        db: Session = Depends(get_db),
    ):
        stmt = select(model).where(model.is_active.is_(True))
        if q and q.strip():
            stmt = stmt.where(model.name.ilike(f"%{q.strip()}%"))
        stmt = stmt.order_by(model.sort_order.asc(), model.id.asc())
        return list(db.scalars(stmt).all())

    @router.post("", response_model=LookupOut, status_code=status.HTTP_201_CREATED)
    def create_item(payload: LookupCreate, db: Session = Depends(get_db)):
        existing = db.scalar(
            select(model).where(func.lower(func.trim(model.name)) == payload.name.lower())
        )
        if existing is not None:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"'{payload.name}' already exists.",
            )

        if keep_other_last:
            other_row = db.scalar(
                select(model).where(func.lower(func.trim(model.name)) == "other")
            )
            max_non_other = db.scalar(
                select(func.coalesce(func.max(model.sort_order), 0)).where(
                    func.lower(func.trim(model.name)) != "other"
                )
            )
            next_order = (max_non_other or 0) + 1
            if other_row is not None and other_row.sort_order <= next_order:
                other_row.sort_order = next_order + 100
        else:
            max_order = db.scalar(select(func.coalesce(func.max(model.sort_order), 0)))
            next_order = (max_order or 0) + 1

        item = model(name=payload.name, is_active=True, sort_order=next_order)
        db.add(item)
        db.commit()
        db.refresh(item)
        return item

    @router.patch("/{item_id}", response_model=LookupOut)
    def update_item(item_id: int, payload: LookupUpdate, db: Session = Depends(get_db)):
        item = db.get(model, item_id)
        if item is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Item not found.")

        if payload.name is not None:
            duplicate = db.scalar(
                select(model).where(
                    func.lower(func.trim(model.name)) == payload.name.lower(),
                    model.id != item_id,
                )
            )
            if duplicate is not None:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail=f"'{payload.name}' already exists.",
                )
            item.name = payload.name

        if payload.is_active is not None:
            item.is_active = payload.is_active

        if payload.sort_order is not None:
            item.sort_order = payload.sort_order

        db.commit()
        db.refresh(item)
        return item

    return router


industry_types_router = create_lookup_router(
    IndustryType, tag="Industry Types", keep_other_last=True
)
account_sources_router = create_lookup_router(
    AccountSource, tag="Account Sources", keep_other_last=False
)
