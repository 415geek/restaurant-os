from pydantic import BaseModel
from dataclasses import dataclass

class Metrics(BaseModel):
    orders: int
    revenue: float
    rating: float
    top_items: list

class Review(BaseModel):
    platform: str
    id: str
    author: str
    rating: int
    text: str

@dataclass
class Item:
    name: str
    qty: float
    unit: str
    supplier_id: str = None
