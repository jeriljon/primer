from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    database_url: str = (
        "postgresql+psycopg://journal_user:journal_pass@localhost:5432/chronicles_db"
    )
    embedding_dim: int = 384

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()
