from typing import List, Optional
from sqlalchemy.orm import Session
import uuid

from models.user import User
from api.schemas.user import UserCreate, UserInDB

from argon2 import PasswordHasher, exceptions
from argon2.exceptions import VerifyMismatchError, InvalidHash

ph = PasswordHasher()

def get_password_hash(password: str) -> str:
    if not password:
        raise ValueError("Password cannot be empty")

    return ph.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    if not plain_password or not hashed_password:
        return False

    try:
        ph.verify(hashed_password, plain_password)

        if ph.check_needs_rehash(hashed_password):
            pass

        return True
    except (VerifyMismatchError, InvalidHash):
        return False
    except Exception:
        return False

class UserService:
    def __init__(self, db: Session):
        self.db = db

    def create_user(self, user: UserCreate) -> UserInDB:
        db_user = User(**user.dict())
        db_user.password = get_password_hash(db_user.password)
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

    def delete_user(self, user_id: uuid.UUID) -> bool:
        db_user = self.db.query(User).filter(User.id == user_id).first()
        if db_user is None:
            return False

        self.db.delete(db_user)
        self.db.commit()
        return True
