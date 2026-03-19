from pydantic import BaseModel
from typing import Optional
import uuid
from enum import Enum
from datetime import datetime
from decimal import Decimal

class OrderStatus(str, Enum):
    CREATED = "CREATED"
    IN_TRANSIT = "IN_TRANSIT"
    DELIVERED = "DELIVERED"
    RECEIVED = "RECEIVED"
    CANCELED = "CANCELED"

class OrderBase(BaseModel):
    user_id: uuid.UUID
    status: OrderStatus = OrderStatus.CREATED
    total_price: Decimal

class OrderCreate(OrderBase):
    pass
class OrderUpdate(BaseModel):
    status: OrderStatus

class OrderInDB(OrderBase):
    id: uuid.UUID
    created_at: datetime

    class Config:
        from_attributes = True