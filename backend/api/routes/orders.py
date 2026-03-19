from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import uuid

from backend.db.database import SessionLocal
from backend.api.models.order import OrderCreate, OrderUpdate, OrderInDB
from backend.services.order_service import OrderService

router = APIRouter(prefix="/orders", tags=["orders"])

@router.post("/", response_model=OrderInDB, status_code=status.HTTP_201_CREATED)
def create_order(order: OrderCreate, db: Session = Depends(SessionLocal)):
    service = OrderService(db)
    return service.create_order(order)

@router.get("/{order_id}", response_model=OrderInDB)
def read_order(order_id: uuid.UUID, db: Session = Depends(SessionLocal)):
    service = OrderService(db)
    db_order = service.get_order(order_id)
    if db_order is None:
        raise HTTPException(status_code=404, detail="Order not found")
    return db_order

@router.get("/", response_model=list[OrderInDB])
def read_orders(skip: int = 0, limit: int = 100, db: Session = Depends(SessionLocal)):
    service = OrderService(db)
    return service.get_orders(skip, limit)

@router.put("/{order_id}", response_model=OrderInDB)
def update_order(order_id: uuid.UUID, order: OrderUpdate, db: Session = Depends(SessionLocal)):
    service = OrderService(db)
    db_order = service.update_order(order_id, order)
    if db_order is None:
        raise HTTPException(status_code=404, detail="Order not found")
    return db_order

@router.delete("/{order_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_order(order_id: uuid.UUID, db: Session = Depends(SessionLocal)):
    service = OrderService(db)
    success = service.delete_order(order_id)
    if not success:
        raise HTTPException(status_code=404, detail="Order not found")
    return