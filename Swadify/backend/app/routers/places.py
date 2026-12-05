from typing import Optional
from fastapi import APIRouter, Query

from app.services.places_service import get_nearby_places

router = APIRouter(prefix="/places", tags=["places"])


@router.get("/nearby")
async def nearby_places(
    lat: float = Query(default=28.6892),
    lng: float = Query(default=77.2116),
    radius: int = Query(default=500, ge=100, le=5000),
    diet: str = Query(default="all"),
    category: str = Query(default="all"),
    max_budget: Optional[float] = Query(default=None, ge=10),
):
    places = await get_nearby_places(
        lat=lat,
        lng=lng,
        radius=radius,
        diet=diet,
        category=category,
        max_budget=max_budget,
    )
    return {"count": len(places), "radius": radius, "places": places}
