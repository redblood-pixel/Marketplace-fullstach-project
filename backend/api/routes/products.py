from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import uuid

from backend.db.database import SessionLocal
from backend.api.models.product import ProductCreate, ProductUpdate, ProductInDB
from backend.services.product_service import ProductService

router = APIRouter(prefix="/products", tags=["products"])

@router.post("/", response_model=ProductInDB, status_code=status.HTTP_201_CREATED)
def create_product(product: ProductCreate, db: Session = Depends(SessionLocal)):
    service = ProductService(db)
    return service.create_product(product)

@router.get("/{product_id}", response_model=ProductInDB)
def read_product(product_id: uuid.UUID, db: Session = Depends(SessionLocal)):
    service = ProductService(db)
    db_product = service.get_product(product_id)
    if db_product is None:
        raise HTTPException(status_code=404, detail="Product not found")
    return db_product

@router.get("/", response_model=list[ProductInDB])
def read_products(skip: int = 0, limit: int = 100, db: Session = Depends(SessionLocal)):
    service = ProductService(db)
    return service.get_products(skip, limit)

@router.put("/{product_id}", response_model=ProductInDB)
def update_product(product_id: uuid.UUID, product: ProductUpdate, db: Session = Depends(SessionLocal)):
    service = ProductService(db)
    db_product = service.update_product(product_id, product)
    if db_product is None:
        raise HTTPException(status_code=404, detail="Product not found")
    return db_product

@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(product_id: uuid.UUID, db: Session = Depends(SessionLocal)):
    service = ProductService(db)
    success = service.delete_product(product_id)
    if not success:
        raise HTTPException(status_code=404, detail="Product not found")
    return