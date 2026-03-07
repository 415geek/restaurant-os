import httpx
from dataclasses import dataclass
from config import settings

@dataclass
class Weather:
    condition: str
    desc: str
    temp: float

    @property
    def is_bad(self) -> bool:
        return self.condition in ["Rain", "Storm", "Snow"]

async def get_tomorrow() -> Weather:
    try:
        async with httpx.AsyncClient() as c:
            r = await c.get(
                "https://api.openweathermap.org/data/2.5/forecast",
                params={"q": settings.RESTAURANT_NAME.split(",")[1] if "," in settings.RESTAURANT_NAME else "San Jose,CA",
                       "appid": settings.OPENWEATHER_KEY, "units": "imperial"}
            )
            data = r.json()
            if "list" in data:
                d = data["list"][8]
            elif isinstance(data, list):
                d = data[8] if len(data) > 8 else data[0]
            else:
                return Weather("Clear", "晴朗", 72.0)
            return Weather(d["weather"][0]["main"], d["weather"][0]["description"], d["main"]["temp"])
    except Exception:
        return Weather("Clear", "晴朗", 72.0)
