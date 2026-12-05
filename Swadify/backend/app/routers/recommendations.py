from typing import Optional
from fastapi import APIRouter, Depends

from app.core.security import get_optional_user
from app.models.entities import User
from app.schemas.schemas import RecommendationRequest
from app.services.places_service import get_nearby_places
from app.services.ranking_service import rank_places, recommend_room_recipes

router = APIRouter(prefix="/recommendations", tags=["recommendations"])


@router.post("")
async def get_recommendations(
    payload: RecommendationRequest,
    current_user: Optional[User] = Depends(get_optional_user),
):
    goal = payload.goal or (current_user.health_goal if current_user else "weight_maintenance")
    budget = payload.budget if payload.budget is not None else (
        round(current_user.daily_budget * 0.45) if current_user else 100.0
    )
    diet = payload.diet or (current_user.diet_preference if current_user else "all")

    places = await get_nearby_places(
        lat=payload.lat,
        lng=payload.lng,
        radius=payload.radius,
        diet=diet,
        category=payload.category,
        max_budget=None,
    )
    ranked = rank_places(
        places=places,
        radius=payload.radius,
        budget=budget,
        goal=goal,
        diet=diet,
        craving=payload.craving,
    )
    recipes = recommend_room_recipes(
        ingredients=payload.room_ingredients,
        budget=budget,
        goal=goal,
        diet=diet,
    )

    top_pick = ranked[0] if ranked else None
    summary_text = (
        f"Top pick: {top_pick['recommended_dish']['name']} at {top_pick['name']} "
        f"(₹{top_pick['recommended_dish']['price']}, {top_pick['recommended_dish']['protein_g']}g protein, {top_pick['distance_m']}m away)."
        if top_pick
        else "No places matched within this radius — try expanding to 1000m or check Room Recipes below!"
    )

    return {
        "goal": goal,
        "budget": budget,
        "diet": diet,
        "summary": summary_text,
        "places": ranked,
        "room_recipes": recipes[:4],
    }
