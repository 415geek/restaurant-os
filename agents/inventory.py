import json
import asyncio
from dataclasses import dataclass
from typing import List
from models.schemas import Item

class InventoryAgent:
    def __init__(self):
        with open("data/suppliers.json") as f:
            self.suppliers = json.load(f)
        self._cancelled = False

    async def parse(self, msg: str) -> List[Item]:
        from services.nova_llm import call
        prompt = f"解析采购指令为JSON数组:\n{msg}\n格式:[{{\"name\":\"x\",\"qty\":1,\"unit\":\"y\"}}]"
        result = await call(prompt)
        try:
            items = json.loads(result)
        except:
            items = [{"name": msg, "qty": 1, "unit": "个"}]
        return [Item(**i) for i in items]

    async def order(self, items: List[Item]):
        from services.sms import send
        matched = self._match(items)
        preview = self._preview(matched)
        await send(f"📝订单预览:\n{preview}\n\n1分钟后发送,回复'取消'撤销")

        await asyncio.sleep(60)
        if not self._cancelled:
            for sup_id, items in matched.items():
                sup = self._get_sup(sup_id)
                from services.email import send_order
                await send_order(sup, items)

    def rollback(self):
        self._cancelled = True
        return "订单已取消"

    async def trip_plan(self, items: List[Item] = None):
        from services.maps import optimize
        from services.sms import send
        from config import settings

        stops = self._local_stores(items)
        route = await optimize(settings.RESTAURANT_ADDR, stops)
        await send(f"🚗采购路线:\n出发:{route['time']}\n{route['stops']}\n导航:{route['url']}")

    def _match(self, items):
        matched = {}
        for item in items:
            for s in self.suppliers:
                if any(c in item.name for c in s["categories"]):
                    item.supplier_id = s["id"]
                    matched.setdefault(s["id"], []).append(item)
                    break
        return matched

    def _preview(self, matched):
        lines = []
        for sup_id, items in matched.items():
            sup = self._get_sup(sup_id)
            lines.append(f"📦 {sup['name']}:")
            lines.extend([f"  - {i.qty}{i.unit} {i.name}" for i in items])
        return "\n".join(lines)

    def _get_sup(self, sup_id):
        return next((s for s in self.suppliers if s["id"] == sup_id), None)

    def _local_stores(self, items):
        stores = []
        for s in self.suppliers:
            stores.append(f"{s['name']} - {s['phone']}")
        return stores
