from pydantic import BaseModel
from typing import Optional, List, Dict, Any
import uuid
from datetime import datetime
from decimal import Decimal

class ProductBase(BaseModel):
    name: str
    description: str
    seller_id: uuid.UUID
    price: Decimal
    characteristics: Optional[Dict[str, Any]] = None
    images: Optional[List[str]] = None
    tags: Optional[List[str]] = None
    product_embedding: Optional[List[float]] = None
    average_rating: Decimal = Decimal('0.00')
    reviews_count: int = 0
    purchases_count: int = 0
    views_count: int = 0

class ProductCreate(ProductBase):
    pass
class ProductUpdate(ProductBase):
    pass
class ProductInDB(ProductBase):
    id: uuid.UUID
    created_at: datetime

    class Config:
        from_attributes = True
