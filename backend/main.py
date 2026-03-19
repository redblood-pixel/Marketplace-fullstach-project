from fastapi import FastAPI
from backend.api.api_v1 import api_router
from backend.core.config import settings

app = FastAPI(title=settings.APP_NAME)
app.include_router(api_router)