from datetime import datetime, timedelta
from typing import Optional
from jose import JWTError, jwt
from passlib.context import CryptContext
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from pydantic import BaseModel
import os

from core.config import settings

SECRET_KEY = settings.SECRET_KEY
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 300
REFRESH_TOKEN_EXPIRE_DAYS = 1000

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/login")

class Token(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"

class TokenPayload(BaseModel):
    sub: str
    email: str
    exp: datetime
    type: str # "access" или "refresh"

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

def create_token(
    data: dict,
    expires_delta: Optional[timedelta] = None,
    token_type: str = "access"
) -> str:
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        minutes = ACCESS_TOKEN_EXPIRE_MINUTES if token_type == "access" else (REFRESH_TOKEN_EXPIRE_DAYS * 24 * 60)
        expire = datetime.utcnow() + timedelta(minutes=minutes)

    to_encode.update({"exp": expire, "type": token_type})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def create_access_token(user_id: str, email: str) -> str:
    return create_token(
        data={"sub": user_id, "email": email},
        expires_delta=timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES),
        token_type="access"
    )

def create_refresh_token(user_id: str, email: str) -> str:
    return create_token(
        data={"sub": user_id, "email": email},
        expires_delta=timedelta(days=REFRESH_TOKEN_EXPIRE_DAYS),
        token_type="refresh"
    )

def decode_token(token: str, expected_type: str) -> TokenPayload:
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        token_data = TokenPayload(**payload)

        if token_data.type != expected_type:
            raise ValueError(f"Invalid token type. Expected {expected_type}, got {token_data.type}")

        return token_data
    except Exception as e:
        raise ValueError("Invalid or expired token") from e
