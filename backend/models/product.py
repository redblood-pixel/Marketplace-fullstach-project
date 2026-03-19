import uuid
from datetime import datetime
from decimal import Decimal
from typing import Any

from sqlalchemy import ForeignKey, String, Text, Numeric, Integer, func
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import JSONB, UUID
from pgvector.sqlalchemy import Vector

class Base(DeclarativeBase):
    pass


# ==========================================
# ГЛАВНАЯ СУЩНОСТЬ: ТОВАР
# ==========================================

class Product(Base):
    __tablename__ = "products"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name: Mapped[str] = mapped_column(String(255))
    description: Mapped[str] = mapped_column(Text)
    
    # FK на продавца (В схеме было Text, но это должен быть UUID)
    seller_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("sellers.id", ondelete="CASCADE"))
    
    price: Mapped[Decimal] = mapped_column(Numeric(10, 2))
    
    # PostgreSQL специфичные поля
    characteristics: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=True)
    images: Mapped[list[str]] = mapped_column(JSONB, nullable=True) # Массив ссылок
    tags: Mapped[list[str]] = mapped_column(JSONB, nullable=True)
    
    # Вектор для AI поиска (размерность 384 - стандарт для многих эмбеддинг-моделей)
    product_embedding: Mapped[list[float]] = mapped_column(Vector(384), nullable=True)
    
    # Агрегированные поля рейтинга и счетчики
    average_rating: Mapped[Decimal] = mapped_column(Numeric(3, 2), default=0.00)
    reviews_count: Mapped[int] = mapped_column(Integer, default=0)
    purchases_count: Mapped[int] = mapped_column(Integer, default=0)
    views_count: Mapped[int] = mapped_column(Integer, default=0)
    
    created_at: Mapped[datetime] = mapped_column(server_default=func.now())



class CategoryToProduct(Base):
    __tablename__ = "category_to_product"

    # Композитный первичный ключ
    product_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("products.id", ondelete="CASCADE"), primary_key=True)
    category_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("categories.id", ondelete="CASCADE"), primary_key=True)

class Cart(Base):
    __tablename__ = "carts"

    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    product_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("products.id", ondelete="CASCADE"), primary_key=True)
    count: Mapped[int] = mapped_column(Integer, default=1)

class Favourite(Base):
    __tablename__ = "favourites"

    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    product_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("products.id", ondelete="CASCADE"), primary_key=True)

# ==========================================
# ЗАКАЗЫ И ОТЗЫВЫ
# ==========================================



class Review(Base):
    __tablename__ = "reviews"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id"))
    product_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("products.id"))
    rate: Mapped[Decimal] = mapped_column(Numeric(2, 1)) # Оценка от 1.0 до 5.0
    text: Mapped[str] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(server_default=func.now())

# ==========================================
# УВЕДОМЛЕНИЯ
# ==========================================

class UserNotification(Base):
    __tablename__ = "user_notifications"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"))
    name: Mapped[str] = mapped_column(String(255))
    description: Mapped[str] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(server_default=func.now())

