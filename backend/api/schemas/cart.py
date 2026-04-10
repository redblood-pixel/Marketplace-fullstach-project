from pydantic import BaseModel, Field
from typing import List, Optional
import uuid

class CartItemBase(BaseModel):
    product_id: uuid.UUID
    count: int = 1

class AddToCart(BaseModel):
    product_id: uuid.UUID
    count: int = 1  # Количество добавляемого товара

class CartItemInDB(CartItemBase):
    user_id: uuid.UUID

    class Config:
        from_attributes = True

class CartResponse(BaseModel):
    items: List[CartItemInDB]

class CartItemResponse(CartItemInDB):
    pass
