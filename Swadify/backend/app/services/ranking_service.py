"""Ranking logic for nearby food places and hostel room recipes."""

from typing import Optional

from app.services.food_catalog import ROOM_RECIPES


def _dish_score(dish: dict, budget: Optional[float], goal: str, craving: str) -> tuple[float, list[str]]:
    score = 50.0
    reasons: list[str] = []

    if budget is not None:
        if dish["price"] <= budget:
            savings = budget - dish["price"]
            score += 20 + min(10.0, savings * 0.2)
            reasons.append(f"Fits ₹{int(budget)} budget (₹{dish['price']})")
        else:
            over = dish["price"] - budget
            score -= min(30.0, over * 0.6)

    if goal == "muscle_gain":
        if dish["protein_g"] >= 25:
            score += 25
            reasons.append(f"High protein ({dish['protein_g']}g)")
        elif dish["protein_g"] >= 18:
            score += 14
            reasons.append(f"Solid protein ({dish['protein_g']}g)")
        else:
            score -= 5
    elif goal == "weight_loss":
        if dish["calories"] <= 420:
            score += 22
            reasons.append(f"Calorie-friendly ({dish['calories']} kcal)")
        elif dish["calories"] > 560:
            score -= 12
        if dish["protein_g"] >= 15:
            score += 8
    else:  # weight_maintenance
        if 320 <= dish["calories"] <= 600:
            score += 15
            reasons.append("Balanced meal macros")
        if dish["protein_g"] >= 15:
            score += 6

    craving_l = (craving or "").strip().lower()
    if craving_l:
        tokens = [t.strip() for t in craving_l.replace(",", " ").split() if len(t.strip()) > 1]
        haystack = f"{dish['name']} {' '.join(dish.get('tags', []))}".lower()
        matched = [t for t in tokens if t in haystack]
        if matched:
            score += 14 * len(matched)
            reasons.append(f"Matches '{craving.strip()}'")
        if "protein" in craving_l and dish["protein_g"] >= 22:
            score += 12
        if any(w in craving_l for w in ("cheap", "budget", "under")) and dish["price"] <= 75:
            score += 10
        if any(w in craving_l for w in ("light", "healthy", "diet")) and dish["calories"] <= 430:
            score += 10

    return score, reasons


def rank_places(
    places: list[dict],
    radius: int = 500,
    budget: Optional[float] = None,
    goal: str = "weight_maintenance",
    diet: str = "all",
    craving: str = "",
) -> list[dict]:
    ranked: list[dict] = []

    for place in places:
        candidate_dishes = place["menu_highlights"]
        if diet == "veg":
            candidate_dishes = [d for d in candidate_dishes if d["is_veg"]]
        elif diet == "non_veg":
            non_veg = [d for d in candidate_dishes if not d["is_veg"]]
            if non_veg:
                candidate_dishes = non_veg

        if not candidate_dishes:
            continue

        best_dish = candidate_dishes[0]
        best_dish_score = -999.0
        best_reasons: list[str] = []

        for dish in candidate_dishes:
            d_score, d_reasons = _dish_score(dish, budget, goal, craving)
            if d_score > best_dish_score:
                best_dish_score = d_score
                best_dish = dish
                best_reasons = d_reasons

        dist_ratio = max(0.0, 1.0 - (place["distance_m"] / max(radius, 100)))
        distance_bonus = dist_ratio * 15.0
        rating_bonus = (place["rating"] - 3.5) * 6.0

        raw_score = best_dish_score + distance_bonus + rating_bonus
        normalized_score = int(max(35, min(99, round(raw_score))))

        reasons = list(dict.fromkeys(best_reasons))
        if place.get("is_inside_campus"):
            reasons.insert(0, f"Inside Campus ({place['distance_m']}m)")
        elif place["distance_m"] <= 300:
            reasons.append(f"Very close ({place['distance_m']}m)")
        elif place["distance_m"] <= radius:
            reasons.append(f"{place['distance_m']}m away")

        enriched = dict(place)
        enriched["recommended_dish"] = best_dish
        enriched["match_score"] = normalized_score
        enriched["match_reasons"] = reasons[:3]
        ranked.append(enriched)

    ranked.sort(key=lambda p: (p["match_score"], -p["distance_m"]), reverse=True)
    return ranked


def recommend_room_recipes(
    ingredients: list[str],
    budget: Optional[float] = None,
    goal: str = "weight_maintenance",
    diet: str = "all",
) -> list[dict]:
    norm_ings = {i.strip().lower() for i in ingredients if i.strip()}
    results = []

    for recipe in ROOM_RECIPES:
        if diet == "veg" and not recipe["is_veg"]:
            continue
        if budget is not None and recipe["estimated_cost"] > budget:
            continue

        recipe_ings = [ing.lower() for ing in recipe["ingredients"]]
        matched = [ing for ing in recipe_ings if any(u in ing or ing in u for u in norm_ings)]
        missing = [ing for ing in recipe_ings if ing not in matched]

        score = 50
        if norm_ings:
            score += int((len(matched) / max(len(recipe_ings), 1)) * 40)
        if goal in recipe["goals"]:
            score += 15
        if recipe["estimated_cost"] <= 40:
            score += 5

        results.append({
            **recipe,
            "matched_ingredients": matched,
            "missing_ingredients": missing,
            "match_score": min(99, score),
        })

    results.sort(key=lambda r: (r["match_score"], -r["estimated_cost"]), reverse=True)
    return results
