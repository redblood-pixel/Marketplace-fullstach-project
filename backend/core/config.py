from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    APP_NAME: str
    DATABASE_URL: str
    S3_URL: str
    S3_ACCESS_KEY: str
    S3_SECRET_KEY: str
    SECRET_KEY: str

    class Config:
        env_file = ".env"

settings = Settings()
