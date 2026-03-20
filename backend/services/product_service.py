from typing import List, Optional
from sqlalchemy.orm import Session
import uuid

from backend.models.product import Product
from backend.api.models.product import ProductCreate, ProductUpdate, ProductInDB

import numpy as np

def generate_product_embedding(text: str) -> list[float]:
    return np.zeros(384).tolist() 

class ProductService:
    def __init__(self, db: Session):
        self.db = db
    
    def create_product(self, product: ProductCreate) -> ProductInDB:
        db_product = Product(**product.dict())
        db_product.product_embedding = generate_product_embedding(db_product.name)
        self.db.add(db_product)
        self.db.commit()
        self.db.refresh(db_product)
        return ProductInDB.model_validate(db_product)
    
    def get_product(self, product_id: uuid.UUID) -> Optional[ProductInDB]:
        db_product = self.db.query(Product).filter(Product.id == product_id).first()
        if db_product is None:
            return None
        return ProductInDB.model_validate(db_product)
    
    def get_products(self, skip: int = 0, limit: int = 100) -> List[ProductInDB]:
        products = self.db.query(Product).offset(skip).limit(limit).all()
        return [ProductInDB.model_validate(product) for product in products]
    
    def update_product(self, product_id: uuid.UUID, product: ProductUpdate) -> Optional[ProductInDB]:
        db_product = self.db.query(Product).filter(Product.id == product_id).first()
        if db_product is None:
            return None
        
        for key, value in product.dict().items():
            setattr(db_product, key, value)
        
        self.db.commit()
        self.db.refresh(db_product)
        return ProductInDB.model_validate(db_product)
    
    def delete_product(self, product_id: uuid.UUID) -> bool:
        db_product = self.db.query(Product).filter(Product.id == product_id).first()
        if db_product is None:
            return False
        
        self.db.delete(db_product)
        self.db.commit()
        return True