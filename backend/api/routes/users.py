from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import uuid

from backend.db.database import SessionLocal
from backend.api.models.user import UserCreate, UserUpdate, UserInDB
from backend.services.user_service import UserService

router = APIRouter(prefix="/users", tags=["users"])

@router.post("/", response_model=UserInDB, status_code=status.HTTP_201_CREATED)
def create_user(user: UserCreate, db: Session = Depends(SessionLocal)):
    service = UserService(db)
    return service.create_user(user)

@router.get("/{user_id}", response_model=UserInDB)
def read_user(user_id: uuid.UUID, db: Session = Depends(SessionLocal)):
    service = UserService(db)
    db_user = service.get_user(user_id)
    if db_user is None:
        raise HTTPException(status_code=404, detail="User not found")
    return db_user

@router.get("/", response_model=list[UserInDB])
def read_users(skip: int = 0, limit: int = 100, db: Session = Depends(SessionLocal)):
    service = UserService(db)
    return service.get_users(skip, limit)

@router.put("/{user_id}", response_model=UserInDB)
def update_user(user_id: uuid.UUID, user: UserUpdate, db: Session = Depends(SessionLocal)):
    service = UserService(db)
    db_user = service.update_user(user_id, user)
    if db_user is None:
        raise HTTPException(status_code=404, detail="User not found")
    return db_user

@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_user(user_id: uuid.UUID, db: Session = Depends(SessionLocal)):
    service = UserService(db)
    success = service.delete_user(user_id)
    if not success:
        raise HTTPException(status_code=404, detail="User not found")
    return