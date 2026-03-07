import httpx

async def optimize(origin: str, stops: list) -> dict:
    from config import settings
    waypoints = "|".join(stops)
    async with httpx.AsyncClient() as c:
        r = await c.get(
            "https://maps.googleapis.com/maps/api/directions/json",
            params={"origin": origin, "destination": origin, "waypoints": f"optimize:true|{waypoints}",
                   "key": settings.GOOGLE_MAPS_KEY}
        )
        data = r.json()
        route = data["routes"][0]
        return {
            "time": route["legs"][0]["duration"]["text"],
            "stops": [stop for stop in stops],
            "url": f"https://www.google.com/maps/dir/{origin}/{','.join(stops)}"
        }
