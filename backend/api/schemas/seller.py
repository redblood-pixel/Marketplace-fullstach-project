from pydantic import BaseModel
from typing import Optional
import uuid

class SellerBase(BaseModel):
    name: str
    user_id: uuid.UUID
    description: str

class SellerCreate(SellerBase):
    pass
class SellerUpdate(SellerBase):
    pass
class SellerInDB(SellerBase):
    id: uuid.UUID

    class Config:
        from_attributes = True
