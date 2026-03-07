from models.schemas import Metrics, Review

class AnalyticsAgent:
    async def daily_report(self, data: dict) -> str:
        m = data.get("doordash", Metrics(orders=0, revenue=0, rating=0, top_items=[]))
        items_str = "\n".join([f"- {i}" for i in m.top_items[:3]])
        return f"""📊 今日营业汇总
订单数: {m.orders}
营收: ${m.revenue:.2f}
评分: {m.rating}/5
热销TOP3:
{items_str}"""

    async def predict(self, weather) -> str:
        if weather.condition == "Rain":
            return "预计外卖订单增加20%,堂食减少30%"
        return "预计影响较小"

    async def gen_reply(self, review: Review) -> str:
        from services.nova_llm import call
        prompt = f"为餐厅评论生成友好回复:\n评分:{review.rating}/5\n内容:{review.text}\n回复:"
        return await call(prompt)

    async def _send_alert(self, weather, impact):
        from services.sms import send
        await send(f"⚠️ 天气预警\n明天{weather.desc}, {weather.temp}°F\n{impact}")
