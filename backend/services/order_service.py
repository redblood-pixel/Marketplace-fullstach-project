from typing import List, Optional
from sqlalchemy.orm import Session
import uuid

from backend.models.order import Order
from backend.api.models.order import OrderCreate, OrderUpdate, OrderInDB

class OrderService:
    def __init__(self, db: Session):
        self.db = db
    
    def create_order(self, order: OrderCreate) -> OrderInDB:
        db_order = Order(**order.dict())
        self.db.add(db_order)
        self.db.commit()
        self.db.refresh(db_order)
        return OrderInDB.model_validate(db_order)
    
    def get_order(self, order_id: uuid.UUID) -> Optional[OrderInDB]:
        db_order = self.db.query(Order).filter(Order.id == order_id).first()
        if db_order is None:
            return None
        return OrderInDB.model_validate(db_order)
    
    def get_orders(self, skip: int = 0, limit: int = 100) -> List[OrderInDB]:
        orders = self.db.query(Order).offset(skip).limit(limit).all()
        return [OrderInDB.model_validate(order) for order in orders]
    
    def update_order(self, order_id: uuid.UUID, order: OrderUpdate) -> Optional[OrderInDB]:
        db_order = self.db.query(Order).filter(Order.id == order_id).first()
        if db_order is None:
            return None
        
        for key, value in order.dict().items():
            setattr(db_order, key, value)
        
        self.db.commit()
        self.db.refresh(db_order)
        return OrderInDB.model_validate(db_order)
    
    def delete_order(self, order_id: uuid.UUID) -> bool:
        db_order = self.db.query(Order).filter(Order.id == order_id).first()
        if db_order is None:
            return False
        
        self.db.delete(db_order)
        self.db.commit()
        return True