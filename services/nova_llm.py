import boto3
import json

client = boto3.client("bedrock-runtime", region_name="us-east-1")

async def call(prompt: str) -> str:
    response = client.invoke_model(
        modelId="amazon.nova-lite-v1:0",
        body=json.dumps({"messages": [{"role": "user", "content": [{"text": prompt}]}], "maxTokens": 500})
    )
    return json.loads(response["body"].read().decode())["output"]["message"]["content"][0]["text"]
