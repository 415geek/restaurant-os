from fastapi import FastAPI
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from api.webhooks import router
from agents.orchestrator import Orchestrator

app = FastAPI(title="Restaurant OS")
app.include_router(router)
scheduler = AsyncIOScheduler()
orch = Orchestrator()

@app.on_event("startup")
async def start():
    scheduler.add_job(lambda: orch.handle("daily_summary"), "cron", hour=22)
    scheduler.add_job(lambda: orch.handle("weather_check"), "cron", hour=20)
    scheduler.add_job(lambda: orch.handle("review_scan"), "interval", hours=1)
    scheduler.start()

@app.get("/health")
def health():
    return {"status": "ok", "name": "Restaurant OS"}

@app.post("/test/{trigger}")
async def test(trigger: str):
    result = await orch.handle(trigger)
    return {"trigger": trigger, "result": str(result)}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
