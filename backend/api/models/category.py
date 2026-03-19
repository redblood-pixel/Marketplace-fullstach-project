from pydantic import BaseModel
from typing import Optional
import uuid

class CategoryBase(BaseModel):
    name: str

class CategoryCreate(CategoryBase):
    pass
class CategoryUpdate(CategoryBase):
    pass
class CategoryInDB(CategoryBase):
    id: uuid.UUID

    class Config:
        from_attributes = True