"""Places discovery service using OpenStreetMap Overpass API with curated local fallback."""

import math
from typing import Optional
import httpx

from app.services.food_catalog import CURATED_PLACE_TEMPLATES


def haversine_meters(lat1: float, lng1: float, lat2: float, lng2: float) -> int:
    r = 6371000
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lng2 - lng1)
    a = math.sin(dphi / 2) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2) ** 2
    return int(round(2 * r * math.atan2(math.sqrt(a), math.sqrt(1 - a))))


def _map_osm_category(amenity: str, name: str) -> str:
    low = name.lower()
    if "mess" in low or "canteen" in low or "hostel" in low or amenity == "canteen":
        return "mess"
    if "tiffin" in low or "dabba" in low or "idli" in low or "dosa" in low:
        return "tiffin"
    if amenity == "cafe" or "cafe" in low or "chai" in low or "coffee" in low:
        return "cafe"
    if amenity == "food_court":
        return "food_court"
    if amenity == "fast_food":
        return "street_food"
    return "food_court"


def _synth_dishes_for_osm(name: str, category: str, is_veg_only: bool) -> list[dict]:
    if category == "cafe":
        dishes = [
            {"name": "Paneer Grilled Sandwich + Chai", "price": 70, "calories": 380, "protein_g": 15, "carbs_g": 46, "fat_g": 14, "is_veg": True, "tags": ["quick", "budget"]},
            {"name": "Oats & Banana Protein Shake", "price": 90, "calories": 340, "protein_g": 22, "carbs_g": 44, "fat_g": 8, "is_veg": True, "tags": ["high_protein", "healthy"]},
        ]
        if not is_veg_only:
            dishes.append({"name": "3-Egg Masala Omelette + Toast", "price": 75, "calories": 420, "protein_g": 24, "carbs_g": 28, "fat_g": 22, "is_veg": False, "tags": ["high_protein", "muscle_gain", "budget"]})
        return dishes
    if category in ("mess", "tiffin"):
        return [
            {"name": "Student Mini Thali (Dal, Roti, Rice, Curd)", "price": 70, "calories": 560, "protein_g": 18, "carbs_g": 85, "fat_g": 15, "is_veg": True, "tags": ["budget", "comfort", "balanced"]},
            {"name": "Light Dal Khichdi + Sprouts", "price": 60, "calories": 390, "protein_g": 15, "carbs_g": 60, "fat_g": 9, "is_veg": True, "tags": ["weight_loss", "light", "budget"]},
        ]
    dishes = [
        {"name": "Rajma / Dal Rice Protein Bowl", "price": 85, "calories": 510, "protein_g": 18, "carbs_g": 82, "fat_g": 10, "is_veg": True, "tags": ["budget", "balanced"]},
        {"name": "Paneer Tikka & Salad Platter", "price": 120, "calories": 430, "protein_g": 25, "carbs_g": 28, "fat_g": 22, "is_veg": True, "tags": ["high_protein", "healthy"]},
    ]
    if not is_veg_only:
        dishes.append({"name": "Grilled Chicken Rice Box", "price": 140, "calories": 550, "protein_g": 40, "carbs_g": 58, "fat_g": 14, "is_veg": False, "tags": ["high_protein", "muscle_gain"]})
    return dishes


async def fetch_osm_places(lat: float, lng: float, radius: int) -> list[dict]:
    """Query OpenStreetMap Overpass API for real nearby food amenities."""
    query = f"""
    [out:json][timeout:6];
    (
      node["amenity"~"restaurant|cafe|fast_food|food_court|canteen"](around:{radius},{lat},{lng});
      way["amenity"~"restaurant|cafe|fast_food|food_court|canteen"](around:{radius},{lat},{lng});
    );
    out center 18;
    """
    url = "https://overpass-api.de/api/interpreter"
    try:
        async with httpx.AsyncClient(timeout=6.0) as client:
            resp = await client.post(url, data={"data": query})
            if resp.status_code != 200:
                return []
            data = resp.json()
    except Exception:
        return []

    places: list[dict] = []
    for elem in data.get("elements", []):
        tags = elem.get("tags", {})
        name = tags.get("name")
        if not name:
            continue
        plat = elem.get("lat") or elem.get("center", {}).get("lat")
        plng = elem.get("lon") or elem.get("center", {}).get("lon")
        if plat is None or plng is None:
            continue

        amenity = tags.get("amenity", "restaurant")
        category = _map_osm_category(amenity, name)
        diet_veg = tags.get("diet:vegetarian") == "only" or "pure veg" in name.lower()
        dishes = _synth_dishes_for_osm(name, category, diet_veg)
        avg_price = round(sum(d["price"] for d in dishes) / len(dishes))
        dist = haversine_meters(lat, lng, float(plat), float(plng))
        addr_parts = [tags.get("addr:street", ""), tags.get("addr:suburb", "")]
        address = ", ".join(p for p in addr_parts if p) or f"Within {dist}m of your location"

        places.append({
            "id": f"osm-{elem.get('id')}",
            "name": name,
            "category": category,
            "is_inside_campus": any(k in f"{name} {address}".lower() for k in ("campus", "hostel", "canteen", "mess", "library", "academic")),
            "lat": float(plat),
            "lng": float(plng),
            "distance_m": dist,
            "avg_price": avg_price,
            "price_range": f"₹{min(d['price'] for d in dishes)} - ₹{max(d['price'] for d in dishes)}",
            "rating": 4.2,
            "is_veg_only": diet_veg,
            "has_veg": True,
            "has_non_veg": not diet_veg,
            "open_now": True,
            "address": address,
            "source": "OpenStreetMap",
            "menu_highlights": dishes,
            "recommended_dish": dishes[0],
        })
    return places


def build_curated_nearby_places(lat: float, lng: float, radius: int) -> list[dict]:
    """Generate student-friendly hostel/mess/tiffin spots anchored around user coordinates."""
    places = []
    for tpl in CURATED_PLACE_TEMPLATES:
        plat = round(lat + tpl["offset_lat"], 6)
        plng = round(lng + tpl["offset_lng"], 6)
        dist = haversine_meters(lat, lng, plat, plng)
        if dist <= radius:
            places.append({
                "id": tpl["slug"],
                "name": tpl["name"],
                "category": tpl["category"],
                "is_inside_campus": tpl.get("is_inside_campus", False),
                "lat": plat,
                "lng": plng,
                "distance_m": dist,
                "avg_price": tpl["avg_price"],
                "price_range": tpl["price_range"],
                "rating": tpl["rating"],
                "is_veg_only": tpl["is_veg_only"],
                "has_veg": tpl["has_veg"],
                "has_non_veg": tpl["has_non_veg"],
                "open_now": True,
                "address": tpl["address"],
                "source": "Swadify Student Guide",
                "menu_highlights": tpl["dishes"],
                "recommended_dish": tpl["dishes"][0],
            })
    return places


async def get_nearby_places(
    lat: float,
    lng: float,
    radius: int = 500,
    diet: str = "all",
    category: str = "all",
    max_budget: Optional[float] = None,
) -> list[dict]:
    """Combine live OpenStreetMap places (when reachable) with curated student spots."""
    osm_places = await fetch_osm_places(lat, lng, radius)
    curated = build_curated_nearby_places(lat, lng, radius)

    # Merge curated student spots + real OSM discoveries, keeping results crisp and deduplicated
    combined = curated + osm_places
    seen_names: set[str] = set()
    filtered: list[dict] = []

    for place in combined:
        norm = place["name"].strip().lower()
        if norm in seen_names:
            continue
        seen_names.add(norm)

        if diet == "veg" and not place["has_veg"]:
            continue
        if diet == "non_veg" and not place["has_non_veg"]:
            continue
        if category != "all":
            if category == "campus":
                if not (place["category"] == "campus" or place.get("is_inside_campus")):
                    continue
            elif place["category"] != category:
                continue
        if max_budget is not None:
            affordable_dishes = [d for d in place["menu_highlights"] if d["price"] <= max_budget]
            if not affordable_dishes and place["avg_price"] > max_budget:
                continue

        filtered.append(place)

    filtered.sort(key=lambda p: p["distance_m"])
    return filtered
