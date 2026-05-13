from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    mysql_host: str = "127.0.0.1"
    mysql_port: int = 3306
    mysql_user: str = "root"
    mysql_password: str = ""
    mysql_database: str = "transport_db"
    secret_key: str = "change_me_to_a_secure_key"
    access_token_expire_minutes: int = 60

    class Config:
        env_file = "../.env"
        env_file_encoding = "utf-8"


settings = Settings()
