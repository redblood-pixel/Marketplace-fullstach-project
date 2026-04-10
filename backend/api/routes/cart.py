# api/routes/cart.py
from fastapi import APIRouter, Depends, HTTPException, status, Body
from sqlalchemy.orm import Session
import uuid
from storage import get_db # Ваш модуль с зависимостью get_db

from core.auth_deps import get_current_user
from models.user import User
from api.schemas.cart import AddToCart, CartResponse, CartItemResponse
from services.cart_service import CartService

router = APIRouter(prefix="/cart", tags=["Cart"])

def get_cart_service(db: Session = Depends(get_db)):
    return CartService(db)

@router.post("/items", response_model=CartItemResponse, status_code=status.HTTP_200_OK)
def add_item(
    data: AddToCart,
    current_user: User = Depends(get_current_user),
    service: CartService = Depends(get_cart_service)
):
    user_id = current_user.id
    return service.add_to_cart(data, user_id)

@router.get("/", response_model=CartResponse)
def get_cart(
    current_user: User = Depends(get_current_user),
    service: CartService = Depends(get_cart_service)
):
    user_id = current_user.id
    return service.get_user_cart(user_id)

@router.put("/items", response_model=CartItemResponse)
def update_item_quantity(
    product_id: uuid.UUID,
    count: int = Body(..., embed=True, ge=1),
    current_user: User = Depends(get_current_user),
    service: CartService = Depends(get_cart_service)
):
    user_id = current_user.id
    return service.update_quantity(user_id, product_id, count)

@router.delete("/items", status_code=status.HTTP_204_NO_CONTENT)
def delete_item(
    product_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    service: CartService = Depends(get_cart_service)
):
    user_id = current_user.id
    success = service.delete_from_cart(user_id, product_id)
    if not success:
        raise HTTPException(status_code=404, detail="Item not found in cart")
    return None

@router.delete("/", status_code=status.HTTP_204_NO_CONTENT)
def clear_cart(
    current_user: User = Depends(get_current_user),
    service: CartService = Depends(get_cart_service)
):
    user_id = current_user.id
    service.clear_cart(user_id)
    return None
