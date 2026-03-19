from typing import List, Optional
from sqlalchemy.orm import Session
import uuid

from backend.models.user import User
from backend.api.models.user import UserCreate, UserUpdate, UserInDB

class UserService:
    def __init__(self, db: Session):
        self.db = db
    
    def create_user(self, user: UserCreate) -> UserInDB:
        db_user = User(**user.dict())
        self.db.add(db_user)
        self.db.commit()
        self.db.refresh(db_user)
        return UserInDB.model_validate(db_user)
    
    def get_user(self, user_id: uuid.UUID) -> Optional[UserInDB]:
        db_user = self.db.query(User).filter(User.id == user_id).first()
        if db_user is None:
            return None
        return UserInDB.model_validate(db_user)
    
    def get_users(self, skip: int = 0, limit: int = 100) -> List[UserInDB]:
        users = self.db.query(User).offset(skip).limit(limit).all()
        return [UserInDB.model_validate(user) for user in users]
    
    def update_user(self, user_id: uuid.UUID, user: UserUpdate) -> Optional[UserInDB]:
        db_user = self.db.query(User).filter(User.id == user_id).first()
        if db_user is None:
            return None
        
        for key, value in user.dict().items():
            setattr(db_user, key, value)
        
        self.db.commit()
        self.db.refresh(db_user)
        return UserInDB.model_validate(db_user)
    
    def delete_user(self, user_id: uuid.UUID) -> bool:
        db_user = self.db.query(User).filter(User.id == user_id).first()
        if db_user is None:
            return False
        
        self.db.delete(db_user)
        self.db.commit()
        return True