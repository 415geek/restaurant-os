import httpx

NOVA_ACT_URL = "https://api.nova-act.aws/v1"

async def call(starting_page: str, instruction: str, schema: dict = None) -> dict:
    from config import settings
    async with httpx.AsyncClient() as c:
        r = await c.post(
            NOVA_ACT_URL + "/act",
            headers={"x-api-key": settings.NOVA_ACT_API_KEY},
            json={"starting_page": starting_page, "instruction": instruction, "schema": schema}
        )
        return r.json()
