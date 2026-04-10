# services/cart_service.py
from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import and_
import uuid

from models.product import Cart  # Ваша модель Cart
from models.product import Product # Модель продукта (для проверки существования)
from api.schemas.cart import AddToCart, CartResponse, CartItemInDB, CartItemResponse
from fastapi import HTTPException, status

class CartService:
    def __init__(self, db: Session):
        self.db = db

    def add_to_cart(self, data: AddToCart, user_id: uuid.UUID) -> CartItemResponse:
        product = self.db.query(Product).filter(Product.id == data.product_id).first()
        if not product:
            raise HTTPException(status_code=404, detail="Product not found")

        cart_item = self.db.query(Cart).filter(
            and_(Cart.user_id == user_id, Cart.product_id == data.product_id)
        ).first()

        if cart_item:
            cart_item.count += data.count
        else:
            cart_item = Cart(
                user_id=user_id,
                product_id=data.product_id,
                count=data.count
            )
            self.db.add(cart_item)

        self.db.commit()
        self.db.refresh(cart_item)

        return CartItemResponse.model_validate(cart_item)

    def get_user_cart(self, user_id: uuid.UUID) -> CartResponse:
        items = self.db.query(Cart).filter(Cart.user_id == user_id).all()
        return CartResponse(items=[CartItemInDB.model_validate(item) for item in items])

    def update_quantity(self, user_id: uuid.UUID, product_id: uuid.UUID, count: int) -> CartItemResponse:
        if count < 1:
            return self.delete_from_cart(user_id, product_id)

        cart_item = self.db.query(Cart).filter(
            and_(Cart.user_id == user_id, Cart.product_id == product_id)
        ).first()

        if not cart_item:
            raise HTTPException(status_code=404, detail="Item not found in cart")

        cart_item.count = count
        self.db.commit()
        self.db.refresh(cart_item)
        return CartItemResponse.model_validate(cart_item)

    def delete_from_cart(self, user_id: uuid.UUID, product_id: uuid.UUID) -> bool:
        cart_item = self.db.query(Cart).filter(
            and_(Cart.user_id == user_id, Cart.product_id == product_id)
        ).first()

        if not cart_item:
            return False

        self.db.delete(cart_item)
        self.db.commit()
        return True

    def clear_cart(self, user_id: uuid.UUID) -> bool:
        self.db.query(Cart).filter(Cart.user_id == user_id).delete()
        self.db.commit()
        return True
