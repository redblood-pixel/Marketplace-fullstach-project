from fastapi import FastAPI
from api import api_router
from contextlib import asynccontextmanager
from core.config import settings
from services import ml_service

from fastapi.middleware.cors import CORSMiddleware

@asynccontextmanager
async def lifespan(app: FastAPI):
    print("Загрузка ML модели")
    ml_service.load_model()
    yield
    print("stopping app")

app = FastAPI(title=settings.APP_NAME, lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["*"]
)
app.include_router(api_router)

@app.get("/health")
def health_check():
    return {"status": "ok", "model_loaded": ml_service.model is not None}
