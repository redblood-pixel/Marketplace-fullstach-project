"""add_hnsw_index_for_product_embedding

Revision ID: 80f4b45b0b24
Revises: b8c8044573b5
Create Date: 2026-04-09 17:26:28.230233

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '80f4b45b0b24'
down_revision: Union[str, Sequence[str], None] = 'b8c8044573b5'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    index_name = "ix_products_product_embedding_hnsw"
    table_name = "products"
    column_name = "product_embedding"
    """Upgrade schema."""

    sql_create_index = f"""
        CREATE INDEX IF NOT EXISTS {index_name}
        ON {table_name}
        USING hnsw ({column_name} vector_cosine_ops);
    """

    op.execute(sql_create_index)


def downgrade() -> None:
    index_name = "ix_products_product_embedding_hnsw"

    sql_drop_index = f"DROP INDEX IF EXISTS {index_name};"
    op.execute(sql_drop_index)
