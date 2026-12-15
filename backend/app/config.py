
from functools import lru_cache

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore"
    )

    # Application
    APP_NAME: str = Field(...)
    APP_VERSION: str = Field(...)
    APP_ENV: str = Field(...)
    DEBUG: bool = Field(...)

    # Server
    HOST: str = Field(...)
    PORT: int = Field(...)

    # Hugging Face
    HF_TOKEN: str = Field(...)

    # Hanya model yang dipakai web yang didaftarkan, sehingga hanya
    # model inilah yang bisa dimuat ke RAM:
    # IndoBERTweet metadata terpilih (preferensi politik), model terbaik penelitian
    MODEL_POLITICAL_S1: str = Field(
        default="evelnap/indobertweet-meta-terpilih-president"
    )
    MODEL_POLITICAL_S2: str = Field(
        default="evelnap/indobertweet-meta-terpilih-president-stg2"
    )

    # Model configuration
    MAX_LENGTH: int = Field(...)
    STAGE2_THRESHOLD: float = Field(...)
    TOXIC_LABEL_INDEX: int = Field(...)
    MODEL_DEVICE: str = Field(...)

    # Model caching (opsional, punya default)
    # Jumlah maksimum model yang disimpan di RAM sekaligus (LRU).
    MAX_LOADED_MODELS: int = Field(default=4)
    # Model yang dimuat di background saat server start (dipisah koma).
    PRELOAD_MODELS: str = Field(
        default="metadata_political_s1,metadata_political_s2"
    )

    # API
    FRONTEND_URL: str = Field(...)

    # Datasets
    REPO: str = Field(...)
    BASE_URL: str = Field(...)

    @property
    def MODEL_IDS(self) -> dict:
        return {
            "metadata_political_s1": self.MODEL_POLITICAL_S1,
            "metadata_political_s2": self.MODEL_POLITICAL_S2,
        }


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
