from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.entities import User
from app.schemas.schemas import ProfileResponse, ProfileUpdate

router = APIRouter(prefix="/profile", tags=["profile"])


def calculate_nutrition_targets(height_cm: float, weight_kg: float, goal: str) -> tuple[float, int, int, int, int]:
    height_m = max(height_cm / 100.0, 1.0)
    bmi = round(weight_kg / (height_m ** 2), 1)

    # Mifflin-St Jeor estimate assuming moderately active student lifestyle
    maintenance_kcal = int(round((10 * weight_kg + 6.25 * height_cm - 5 * 21 + 5) * 1.45))
    if goal == "weight_loss":
        target_kcal = max(1400, maintenance_kcal - 400)
        protein_g = int(round(weight_kg * 1.6))
        fat_g = int(round((target_kcal * 0.25) / 9))
    elif goal == "muscle_gain":
        target_kcal = maintenance_kcal + 300
        protein_g = int(round(weight_kg * 1.9))
        fat_g = int(round((target_kcal * 0.25) / 9))
    else:
        target_kcal = maintenance_kcal
        protein_g = int(round(weight_kg * 1.3))
        fat_g = int(round((target_kcal * 0.27) / 9))

    remaining_kcal = max(200, target_kcal - (protein_g * 4 + fat_g * 9))
    carbs_g = int(round(remaining_kcal / 4))
    return bmi, target_kcal, protein_g, carbs_g, fat_g


def build_profile_response(user: User) -> ProfileResponse:
    bmi, kcal, protein, carbs, fat = calculate_nutrition_targets(
        user.height_cm, user.weight_kg, user.health_goal
    )
    return ProfileResponse(
        id=user.id,
        name=user.name,
        email=user.email,
        height_cm=user.height_cm,
        weight_kg=user.weight_kg,
        health_goal=user.health_goal,
        diet_preference=user.diet_preference,
        daily_budget=user.daily_budget,
        search_radius=user.search_radius,
        selected_dashboard=user.selected_dashboard,
        bmi=bmi,
        target_calories=kcal,
        target_protein_g=protein,
        target_carbs_g=carbs,
        target_fat_g=fat,
    )


@router.get("", response_model=ProfileResponse)
def get_profile(current_user: User = Depends(get_current_user)):
    return build_profile_response(current_user)


@router.put("", response_model=ProfileResponse)
def update_profile(
    payload: ProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    update_data = payload.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        if key == "name" and value is not None:
            value = value.strip()
        setattr(current_user, key, value)

    db.add(current_user)
    db.commit()
    db.refresh(current_user)
    return build_profile_response(current_user)
