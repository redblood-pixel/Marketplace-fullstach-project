from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import uuid

from backend.db.database import SessionLocal
from backend.api.models.category import CategoryCreate, CategoryUpdate, CategoryInDB
from backend.services.category_service import CategoryService

router = APIRouter(prefix="/categories", tags=["categories"])

@router.post("/", response_model=CategoryInDB, status_code=status.HTTP_201_CREATED)
def create_category(category: CategoryCreate, db: Session = Depends(SessionLocal)):
    service = CategoryService(db)
    return service.create_category(category)

@router.get("/{category_id}", response_model=CategoryInDB)
def read_category(category_id: uuid.UUID, db: Session = Depends(SessionLocal)):
    service = CategoryService(db)
    db_category = service.get_category(category_id)
    if db_category is None:
        raise HTTPException(status_code=404, detail="Category not found")
    return db_category

@router.get("/", response_model=list[CategoryInDB])
def read_categories(skip: int = 0, limit: int = 100, db: Session = Depends(SessionLocal)):
    service = CategoryService(db)
    return service.get_categories(skip, limit)

@router.put("/{category_id}", response_model=CategoryInDB)
def update_category(category_id: uuid.UUID, category: CategoryUpdate, db: Session = Depends(SessionLocal)):
    service = CategoryService(db)
    db_category = service.update_category(category_id, category)
    if db_category is None:
        raise HTTPException(status_code=404, detail="Category not found")
    return db_category

@router.delete("/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_category(category_id: uuid.UUID, db: Session = Depends(SessionLocal)):
    service = CategoryService(db)
    success = service.delete_category(category_id)
    if not success:
        raise HTTPException(status_code=404, detail="Category not found")
    return