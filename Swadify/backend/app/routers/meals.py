from datetime import date, timedelta
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.entities import Meal, User
from app.routers.profile import calculate_nutrition_targets
from app.schemas.schemas import MealCreate, MealOut, MealUpdate
from app.services.food_catalog import FOOD_NUTRITION_DB

router = APIRouter(prefix="/meals", tags=["meals"])


@router.get("/catalog")
def food_catalog(q: str = Query(default="")):
    query = q.strip().lower()
    if not query:
        return {"items": FOOD_NUTRITION_DB}
    matches = [item for item in FOOD_NUTRITION_DB if query in item["name"].lower()]
    return {"items": matches}


@router.get("", response_model=list[MealOut])
def list_meals(
    logged_date: str = Query(default=""),
    days: int = Query(default=14, ge=1, le=90),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(Meal).filter(Meal.user_id == current_user.id)
    if logged_date:
        query = query.filter(Meal.logged_date == logged_date)
    else:
        cutoff = (date.today() - timedelta(days=days - 1)).isoformat()
        query = query.filter(Meal.logged_date >= cutoff)
    return query.order_by(Meal.logged_date.desc(), Meal.id.desc()).all()


@router.get("/summary")
def nutrition_summary(
    target_date: str = Query(default=""),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    day = target_date or date.today().isoformat()
    week_start = (date.today() - timedelta(days=6)).isoformat()

    rows = (
        db.query(Meal)
        .filter(Meal.user_id == current_user.id, Meal.logged_date >= week_start)
        .all()
    )

    day_meals = [m for m in rows if m.logged_date == day]
    totals = {
        "calories": round(sum(m.calories for m in day_meals), 1),
        "protein_g": round(sum(m.protein_g for m in day_meals), 1),
        "carbs_g": round(sum(m.carbs_g for m in day_meals), 1),
        "fat_g": round(sum(m.fat_g for m in day_meals), 1),
    }

    _, target_kcal, target_protein, target_carbs, target_fat = calculate_nutrition_targets(
        current_user.height_cm, current_user.weight_kg, current_user.health_goal
    )

    daily_map: dict[str, dict] = {}
    for offset in range(6, -1, -1):
        d = (date.today() - timedelta(days=offset)).isoformat()
        daily_map[d] = {"date": d, "calories": 0.0, "protein_g": 0.0}

    for m in rows:
        if m.logged_date in daily_map:
            daily_map[m.logged_date]["calories"] += m.calories
            daily_map[m.logged_date]["protein_g"] += m.protein_g

    return {
        "date": day,
        "totals": totals,
        "targets": {
            "calories": target_kcal,
            "protein_g": target_protein,
            "carbs_g": target_carbs,
            "fat_g": target_fat,
        },
        "weekly_series": [
            {
                "date": v["date"],
                "calories": round(v["calories"], 1),
                "protein_g": round(v["protein_g"], 1),
            }
            for v in daily_map.values()
        ],
    }


@router.post("", response_model=MealOut, status_code=status.HTTP_201_CREATED)
def create_meal(
    payload: MealCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    meal = Meal(
        user_id=current_user.id,
        name=payload.name.strip(),
        meal_type=payload.meal_type,
        calories=payload.calories,
        protein_g=payload.protein_g,
        carbs_g=payload.carbs_g,
        fat_g=payload.fat_g,
        cost=payload.cost,
        logged_date=payload.logged_date,
    )
    db.add(meal)
    db.commit()
    db.refresh(meal)
    return meal


@router.put("/{meal_id}", response_model=MealOut)
def update_meal(
    meal_id: int,
    payload: MealUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    meal = (
        db.query(Meal)
        .filter(Meal.id == meal_id, Meal.user_id == current_user.id)
        .first()
    )
    if not meal:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Meal not found")

    for key, value in payload.model_dump(exclude_unset=True).items():
        if isinstance(value, str):
            value = value.strip()
        setattr(meal, key, value)

    db.add(meal)
    db.commit()
    db.refresh(meal)
    return meal


@router.delete("/{meal_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_meal(
    meal_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    meal = (
        db.query(Meal)
        .filter(Meal.id == meal_id, Meal.user_id == current_user.id)
        .first()
    )
    if not meal:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Meal not found")
    db.delete(meal)
    db.commit()
    return None
