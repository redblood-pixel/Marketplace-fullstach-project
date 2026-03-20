from fastapi import APIRouter

from backend.api.routes import categories, users, sellers, orders, products

api_router = APIRouter(prefix="/api/v1")

api_router.include_router(categories.router, prefix="", tags=["categories"])
api_router.include_router(users.router, prefix="", tags=["users"])
api_router.include_router(sellers.router, prefix="", tags=["sellers"])
api_router.include_router(orders.router, prefix="", tags=["orders"])
api_router.include_router(products.router, prefix="", tags=["products"])