"""Database configuration settings."""

import os
from dataclasses import dataclass

from dotenv import load_dotenv

load_dotenv()


@dataclass
class DatabaseConfig:
    """Database configuration from environment variables."""

    host: str
    port: int
    database: str
    user: str
    password: str
    pool_size: int = 5
    max_overflow: int = 10
    echo: bool = False

    @classmethod
    def from_env(cls) -> "DatabaseConfig":
        """Create configuration from environment variables."""
        return cls(
            host=os.getenv("DB_HOST", "localhost"),
            port=int(os.getenv("DB_PORT", "5432")),
            database=os.getenv("DB_NAME", "relationshipos"),
            user=os.getenv("DB_USER", "postgres"),
            password=os.getenv("DB_PASSWORD", ""),
            pool_size=int(os.getenv("DB_POOL_SIZE", "5")),
            max_overflow=int(os.getenv("DB_MAX_OVERFLOW", "10")),
            echo=os.getenv("DB_ECHO", "false").lower() == "true",
        )


def get_database_url(config: DatabaseConfig | None = None) -> str:
    """Get SQLAlchemy database URL from configuration."""
    db_type = os.getenv("DB_TYPE", "postgresql")
    if db_type == "sqlite":
        return f"sqlite:///./dev.db"
    else:
        if config is None:
            config = DatabaseConfig.from_env()
        return f"postgresql://{config.user}:{config.password}@{config.host}:{config.port}/{config.database}"

