from .analytics import AnalyticsAgent
from .inventory import InventoryAgent
from .platform import PlatformAgent

class Orchestrator:
    def __init__(self):
        self.analytics = AnalyticsAgent()
        self.inventory = InventoryAgent()
        self.platform = PlatformAgent()

    async def handle(self, trigger: str, payload: dict = None):
        match trigger:
            case "daily_summary":
                data = await self.platform.scrape_all()
                report = await self.analytics.daily_report(data)
                from services.sms import send
                await send(report)
                return report

            case "weather_check":
                from services.weather import get_tomorrow
                w = await get_tomorrow()
                if w.is_bad:
                    impact = await self.analytics.predict(w)
                    await self.analytics._send_alert(w, impact)
                return f"Weather: {w.desc}"

            case "sms_inbound":
                return await self._handle_sms(payload["Body"])

            case "review_scan":
                reviews = await self.platform.get_reviews()
                for r in reviews:
                    reply = await self.analytics.gen_reply(r)
                    await self.platform.post_reply(r, reply)
                return f"Replied {len(reviews)} reviews"

            case "order_test":
                items = await self.inventory.parse("3箱餐盒,10磅猪肉")
                await self.inventory.order(items)
                return "Order test sent"

    async def _handle_sms(self, msg: str):
        if "需要" in msg or "订" in msg:
            items = await self.inventory.parse(msg)
            await self.inventory.order(items)
            return "Processing order..."
        elif "取消" in msg:
            return self.inventory.rollback()
        elif "路线" in msg:
            await self.inventory.trip_plan()
            return "Route sent"
        elif "汇总" in msg:
            return await self.handle("daily_summary")
        else:
            return "指令: 汇总/订/取消/路线"
