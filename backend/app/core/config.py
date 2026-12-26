import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "SafeSphere"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    
    # Database URL defaults to sqlite if MySQL is not configured
    DATABASE_URL: str = "sqlite:///./safesphere.db"
    
    # JWT Auth
    SECRET_KEY: str = "safesphere_super_secret_jwt_key_production_grade_change_in_prod"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440 # 24 hours
    
    # ML Paths
    MODEL_PATH: str = os.path.join(os.path.dirname(__file__), "../../../ml/models/best_model.joblib")
    SCALER_PATH: str = os.path.join(os.path.dirname(__file__), "../../../ml/models/feature_scaler.joblib")
    METADATA_PATH: str = os.path.join(os.path.dirname(__file__), "../../../ml/models/model_metadata.json")
    
    # Route Weights
    WEIGHT_SAFETY: float = 0.6
    WEIGHT_DISTANCE: float = 0.2
    WEIGHT_TIME: float = 0.2

    class Config:
        env_file = ".env"
        extra = "ignore"

settings = Settings()
