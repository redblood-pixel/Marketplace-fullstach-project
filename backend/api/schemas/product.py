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
    product_embedding: Optional[List[float]] = None
    preview: Optional[str] = None
    images: Optional[List[str]] = None
    average_rating: Decimal = Decimal('0.00')
    reviews_count: int = 0
    purchases_count: int = 0
    views_count: int = 0

class ProductCreate(BaseModel):
    name: str
    description: str
    category: Optional[str] = None
    seller_id: uuid.UUID
    price: Decimal
    preview: Optional[str] = None
    characteristics: Optional[Dict[str, Any]] = None


class ProductUpdate(BaseModel):
    name: str
    description: str
    seller_id: uuid.UUID
    category: Optional[str] = None
    price: Decimal
    characteristics: Optional[Dict[str, Any]] = None


class ProductResponse(BaseModel):
    name: str
    description: str
    seller_id: uuid.UUID
    price: Decimal
    category: Optional[str] = None
    characteristics: Optional[Dict[str, Any]] = None
    preview: Optional[str] = None
    images: Optional[List[str]] = None
    average_rating: Decimal = Decimal('0.00')
    reviews_count: int = 0
    purchases_count: int = 0
    views_count: int = 0

class ProductInDB(ProductBase):
    id: uuid.UUID
    created_at: datetime

    class Config:
        from_attributes = True
