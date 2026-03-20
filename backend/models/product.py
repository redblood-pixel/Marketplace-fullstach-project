import uuid
from datetime import datetime
from decimal import Decimal
from typing import Any

from .base import Base
from sqlalchemy import ForeignKey, String, Text, Numeric, Integer, func
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy.dialects.postgresql import JSONB, UUID
from pgvector.sqlalchemy import Vector

class Product(Base):
    __tablename__ = "products"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name: Mapped[str] = mapped_column(String(255))
    description: Mapped[str] = mapped_column(Text)
    
    # FK на продавца
    seller_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("sellers.id", ondelete="CASCADE"))
    
    price: Mapped[Decimal] = mapped_column(Numeric(10, 2))
    
    # PostgreSQL специфичные поля
    characteristics: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=True)
    images: Mapped[list[str]] = mapped_column(JSONB, nullable=True) # Массив ссылок
    tags: Mapped[list[str]] = mapped_column(JSONB, nullable=True)
    
    # Вектор для AI поиска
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

