from twilio.rest import Client
from config import settings
from fastapi import APIRouter, Form

client = Client(settings.TWILIO_SID, settings.TWILIO_AUTH)

async def send(msg: str, to: str = None):
    client.messages.create(
        body=msg,
        from_=settings.TWILIO_PHONE,
        to=to or settings.OWNER_PHONE
    )

router = APIRouter()

@router.post("/sms")
async def inbound(From: str = Form(...), Body: str = Form(...)):
    from agents.orchestrator import Orchestrator
    await Orchestrator().handle("sms_inbound", {"From": From, "Body": Body})
    return "OK"
