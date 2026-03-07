from fastapi import APIRouter, Form

router = APIRouter()

@router.post("/sms")
async def inbound(From: str = Form(...), Body: str = Form(...)):
    from agents.orchestrator import Orchestrator
    await Orchestrator().handle("sms_inbound", {"From": From, "Body": Body})
    return "OK"
