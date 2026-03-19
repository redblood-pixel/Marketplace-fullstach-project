from typing import List, Optional
from sqlalchemy.orm import Session
import uuid

from backend.models.seller import Seller
from backend.api.models.seller import SellerCreate, SellerUpdate, SellerInDB

class SellerService:
    def __init__(self, db: Session):
        self.db = db
    
    def create_seller(self, seller: SellerCreate) -> SellerInDB:
        db_seller = Seller(**seller.dict())
        self.db.add(db_seller)
        self.db.commit()
        self.db.refresh(db_seller)
        return SellerInDB.model_validate(db_seller)
    
    def get_seller(self, seller_id: uuid.UUID) -> Optional[SellerInDB]:
        db_seller = self.db.query(Seller).filter(Seller.id == seller_id).first()
        if db_seller is None:
            return None
        return SellerInDB.model_validate(db_seller)
    
    def get_sellers(self, skip: int = 0, limit: int = 100) -> List[SellerInDB]:
        sellers = self.db.query(Seller).offset(skip).limit(limit).all()
        return [SellerInDB.model_validate(seller) for seller in sellers]
    
    def update_seller(self, seller_id: uuid.UUID, seller: SellerUpdate) -> Optional[SellerInDB]:
        db_seller = self.db.query(Seller).filter(Seller.id == seller_id).first()
        if db_seller is None:
            return None
        
        for key, value in seller.dict().items():
            setattr(db_seller, key, value)
        
        self.db.commit()
        self.db.refresh(db_seller)
        return SellerInDB.model_validate(db_seller)
    
    def delete_seller(self, seller_id: uuid.UUID) -> bool:
        db_seller = self.db.query(Seller).filter(Seller.id == seller_id).first()
        if db_seller is None:
            return False
        
        self.db.delete(db_seller)
        self.db.commit()
        return True