import uuid

from sqlalchemy import UUID, String
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship
from backend.models.product import Base

class Category(Base):
    __tablename__ = "categories"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name: Mapped[str] = mapped_column(String(255))