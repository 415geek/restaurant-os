from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    NOVA_ACT_API_KEY: str
    AWS_REGION: str = "us-east-1"
    TWILIO_SID: str
    TWILIO_AUTH: str
    TWILIO_PHONE: str
    OWNER_PHONE: str
    OPENWEATHER_KEY: str
    GOOGLE_MAPS_KEY: str
    RESTAURANT_NAME: str = "好味道"
    RESTAURANT_ADDR: str = "123 Main St"
    OPEN_TIME: str = "11:00"

    class Config:
        env_file = ".env"

settings = Settings()
