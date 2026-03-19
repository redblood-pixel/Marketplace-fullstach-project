from typing import List, Optional
from sqlalchemy.orm import Session
import uuid

from backend.models.category import Category
from backend.api.models.category import CategoryCreate, CategoryUpdate, CategoryInDB

class CategoryService:
    def __init__(self, db: Session):
        self.db = db
    
    def create_category(self, category: CategoryCreate) -> CategoryInDB:
        db_category = Category(**category.dict())
        self.db.add(db_category)
        self.db.commit()
        self.db.refresh(db_category)
        return CategoryInDB.model_validate(db_category)
    
    def get_category(self, category_id: uuid.UUID) -> Optional[CategoryInDB]:
        db_category = self.db.query(Category).filter(Category.id == category_id).first()
        if db_category is None:
            return None
        return CategoryInDB.model_validate(db_category)
    
    def get_categories(self, skip: int = 0, limit: int = 100) -> List[CategoryInDB]:
        categories = self.db.query(Category).offset(skip).limit(limit).all()
        return [CategoryInDB.model_validate(cat) for cat in categories]
    
    def update_category(self, category_id: uuid.UUID, category: CategoryUpdate) -> Optional[CategoryInDB]:
        db_category = self.db.query(Category).filter(Category.id == category_id).first()
        if db_category is None:
            return None
        
        for key, value in category.dict().items():
            setattr(db_category, key, value)
        
        self.db.commit()
        self.db.refresh(db_category)
        return CategoryInDB.model_validate(db_category)
    
    def delete_category(self, category_id: uuid.UUID) -> bool:
        db_category = self.db.query(Category).filter(Category.id == category_id).first()
        if db_category is None:
            return False
        
        self.db.delete(db_category)
        self.db.commit()
        return True