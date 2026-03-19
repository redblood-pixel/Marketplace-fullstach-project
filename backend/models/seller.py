import uuid

from backend.models.product import Base

from sqlalchemy import UUID, String
from sqlalchemy.orm import Mapped, mapped_column

class Seller(Base):
    __tablename__ = "sellers"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name: Mapped[str] = mapped_column(String(255))