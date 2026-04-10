from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from datetime import timedelta
from core.auth import (
    verify_password, get_password_hash, create_access_token
)
from storage import get_db
from models.user import User
from api.schemas.user import UserCreate, UserInDB

from core.auth import (
    verify_password, get_password_hash,
    create_access_token, create_refresh_token, decode_token
)
from core.auth import Token as TokenSchema

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=UserInDB, status_code=status.HTTP_201_CREATED)
def register(user_data: UserCreate, db: Session = Depends(get_db)):
    if db.query(User).filter(User.email == user_data.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")

    db_user = User(
        email=user_data.email,
        password=get_password_hash(user_data.password),
        name=user_data.name if hasattr(user_data, 'name') else None
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

@router.post("/login", response_model=TokenSchema)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == form_data.username).first()

    if not user or not verify_password(form_data.password, user.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    access_token = create_access_token(user_id=str(user.id), email=user.email)
    refresh_token = create_refresh_token(user_id=str(user.id), email=user.email)

    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer"
    }

@router.post("/refresh", response_model=TokenSchema)
def refresh_token(
    refresh_token: str,
    db: Session = Depends(get_db)
):
    try:
        payload = decode_token(refresh_token, expected_type="refresh")
        user_id = payload.sub
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired refresh token",
            headers={"WWW-Authenticate": "Bearer"},
        ) from e

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # Генерируем новую пару
    new_access_token = create_access_token(user_id=str(user.id), email=user.email)
    new_refresh_token = create_refresh_token(user_id=str(user.id), email=user.email)

    return {
        "access_token": new_access_token,
        "refresh_token": new_refresh_token,
        "token_type": "bearer"
    }
