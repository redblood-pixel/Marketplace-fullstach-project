from typing import List, Optional
from sqlalchemy.orm import Session
import uuid

from models.product import Product
from api.schemas.product import ProductCreate, ProductUpdate, ProductInDB
from models import CategoryToProduct
from services.ml_service import ml_service

import numpy as np

def generate_product_embedding(text: str) -> list[float]:
    return np.zeros(384).tolist()

class ProductService:
    def __init__(self, db: Session):
        self.db = db

    def create_product(self, product: ProductCreate) -> ProductInDB:
        product_data = product.model_dump()
        categories_data = product_data.pop('category', None)

        db_product = Product(**product_data)
        db_product.product_embedding = ml_service.get_card_embedding(db_product.preview, [db_product.name, db_product.description])
        print(db_product.product_embedding)
        # db_product.product_embedding = generate_product_embedding(db_product.name)

        self.db.add(db_product)
        self.db.commit()
        self.db.refresh(db_product)

        if categories_data:

            association = CategoryToProduct(
                product_id=db_product.id,
                category_id=categories_data
            )
            self.db.add(association)
            self.db.commit()
        return ProductInDB.model_validate(db_product)

    def get_product(self, product_id: uuid.UUID) -> Optional[ProductInDB]:
        db_product = self.db.query(Product).filter(Product.id == product_id).first()
        if db_product is None:
            return None
        return ProductInDB.model_validate(db_product)

    def get_products(self, skip: int = 0, limit: int = 100, ids: list[uuid.UUID] = []) -> List[ProductInDB]:
        if ids:
            products = self.db.query(Product).filter(Product.id in ids)
        else:
            products = self.db.query(Product).offset(skip).limit(limit).all()
        return [ProductInDB.model_validate(product) for product in products]

    def get_similar_products(self, product_id: uuid.UUID, top_k=10):
        target_product = self.db.query(Product).filter(Product.id == product_id).first()

        if not target_product or target_product.product_embedding is None:
            return []

        target_embedding = target_product.product_embedding

        # searching similar in db
        query = self.db.query(Product).filter(
            Product.product_embedding.isnot(None)
        )
        query = query.filter(Product.id != product_id)
        query = query.order_by(Product.product_embedding.cosine_distance(target_embedding))

        return query.limit(top_k).all()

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
