import smtplib
from email.mime.text import MIMEText
from config import settings

async def send_order(supplier: dict, items: list):
    msg = MIMEText(f"新订单: {', '.join(f'{i.qty}{i.unit} {i.name}' for i in items)}")
    msg["Subject"] = f"新订单 - {supplier['name']}"
    msg["From"] = "orders@restaurantos.com"
    msg["To"] = supplier["email"]

    with smtplib.SMTP("smtp.gmail.com", 587) as server:
        server.starttls()
        server.login(settings.GOOGLE_MAPS_KEY, settings.GOOGLE_MAPS_KEY)
        server.send_message(msg)
