from models.schemas import Metrics, Review
from nova.base import call

URLS = {
    "doordash": "https://merchant.doordash.com",
    "yelp": "https://biz.yelp.com",
    "google": "https://business.google.com",
}

class PlatformAgent:
    async def scrape_all(self) -> dict:
        return {"doordash": await self._scrape("doordash")}

    async def _scrape(self, p: str) -> Metrics:
        m = await call(
            URLS[p],
            "Navigate to analytics dashboard, Select today's date range, Extract: orders, revenue, rating, top 3 items",
            {"type":"object","properties":{
                "orders":{"type":"integer"},
                "revenue":{"type":"number"},
                "rating":{"type":"number"},
                "top_items":{"type":"array"}
            }}
        )
        return Metrics(**m["response"])

    async def get_reviews(self) -> list[Review]:
        reviews = []
        for p in ["yelp", "google"]:
            r = await call(
                URLS[p],
                "Go to reviews section, Find unreplied reviews from last 24h",
                {"type":"array","items":{
                    "type":"object",
                    "properties":{
                        "id":{"type":"string"},
                        "author":{"type":"string"},
                        "rating":{"type":"integer"},
                        "text":{"type":"string"}
                    }
                }}
            )
            reviews.extend([Review(platform=p, **x) for x in r["response"]])
        return reviews

    async def post_reply(self, review: Review, reply: str):
        await call(
            URLS[review.platform],
            f"Find review by {review.author}, click reply, type: {reply}, submit",
            {"type":"object","properties":{"success":{"type":"boolean"}}}
        )
