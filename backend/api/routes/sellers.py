from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import uuid

from backend.db.database import SessionLocal
from backend.api.models.seller import SellerCreate, SellerUpdate, SellerInDB
from backend.services.seller_service import SellerService

router = APIRouter(prefix="/sellers", tags=["sellers"])

@router.post("/", response_model=SellerInDB, status_code=status.HTTP_201_CREATED)
def create_seller(seller: SellerCreate, db: Session = Depends(SessionLocal)):
    service = SellerService(db)
    return service.create_seller(seller)

@router.get("/{seller_id}", response_model=SellerInDB)
def read_seller(seller_id: uuid.UUID, db: Session = Depends(SessionLocal)):
    service = SellerService(db)
    db_seller = service.get_seller(seller_id)
    if db_seller is None:
        raise HTTPException(status_code=404, detail="Seller not found")
    return db_seller

@router.get("/", response_model=list[SellerInDB])
def read_sellers(skip: int = 0, limit: int = 100, db: Session = Depends(SessionLocal)):
    service = SellerService(db)
    return service.get_sellers(skip, limit)

@router.put("/{seller_id}", response_model=SellerInDB)
def update_seller(seller_id: uuid.UUID, seller: SellerUpdate, db: Session = Depends(SessionLocal)):
    service = SellerService(db)
    db_seller = service.update_seller(seller_id, seller)
    if db_seller is None:
        raise HTTPException(status_code=404, detail="Seller not found")
    return db_seller

@router.delete("/{seller_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_seller(seller_id: uuid.UUID, db: Session = Depends(SessionLocal)):
    service = SellerService(db)
    success = service.delete_seller(seller_id)
    if not success:
        raise HTTPException(status_code=404, detail="Seller not found")
    return