from datetime import date
from typing import Literal, Optional
from pydantic import BaseModel, Field, field_validator


HealthGoal = Literal["weight_loss", "muscle_gain", "weight_maintenance"]
DietPref = Literal["all", "veg", "non_veg"]
DashboardName = Literal["home", "expenses", "nutrition"]
ExpenseCategory = Literal["mess", "outside_food", "groceries"]
MealType = Literal["breakfast", "lunch", "snacks", "dinner"]


class SignupRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    email: str = Field(..., min_length=5, max_length=255)
    password: str = Field(..., min_length=6, max_length=128)
    height_cm: float = Field(default=170.0, ge=100, le=250)
    weight_kg: float = Field(default=65.0, ge=30, le=250)
    health_goal: HealthGoal = "weight_maintenance"
    diet_preference: DietPref = "all"
    daily_budget: float = Field(default=250.0, ge=20, le=10000)
    search_radius: int = Field(default=500, ge=100, le=5000)

    @field_validator("email")
    @classmethod
    def normalize_email(cls, v: str) -> str:
        v = v.strip().lower()
        if "@" not in v or "." not in v.split("@")[-1]:
            raise ValueError("Invalid email address")
        return v


class LoginRequest(BaseModel):
    email: str
    password: str

    @field_validator("email")
    @classmethod
    def normalize_email(cls, v: str) -> str:
        return v.strip().lower()


class ProfileResponse(BaseModel):
    id: int
    name: str
    email: str
    height_cm: float
    weight_kg: float
    health_goal: HealthGoal
    diet_preference: DietPref
    daily_budget: float
    search_radius: int
    selected_dashboard: DashboardName
    bmi: float
    target_calories: int
    target_protein_g: int
    target_carbs_g: int
    target_fat_g: int


class ProfileUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=120)
    height_cm: Optional[float] = Field(default=None, ge=100, le=250)
    weight_kg: Optional[float] = Field(default=None, ge=30, le=250)
    health_goal: Optional[HealthGoal] = None
    diet_preference: Optional[DietPref] = None
    daily_budget: Optional[float] = Field(default=None, ge=20, le=10000)
    search_radius: Optional[int] = Field(default=None, ge=100, le=5000)
    selected_dashboard: Optional[DashboardName] = None


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: ProfileResponse


class ExpenseCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=160)
    amount: float = Field(..., gt=0, le=100000)
    category: ExpenseCategory = "outside_food"
    notes: str = Field(default="", max_length=300)
    spent_date: str = Field(default_factory=lambda: date.today().isoformat())


class ExpenseUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=160)
    amount: Optional[float] = Field(default=None, gt=0, le=100000)
    category: Optional[ExpenseCategory] = None
    notes: Optional[str] = Field(default=None, max_length=300)
    spent_date: Optional[str] = None


class ExpenseOut(BaseModel):
    id: int
    title: str
    amount: float
    category: str
    notes: str
    spent_date: str

    model_config = {"from_attributes": True}


class MealCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=160)
    meal_type: MealType = "lunch"
    calories: float = Field(..., ge=0, le=5000)
    protein_g: float = Field(default=0.0, ge=0, le=500)
    carbs_g: float = Field(default=0.0, ge=0, le=1000)
    fat_g: float = Field(default=0.0, ge=0, le=500)
    cost: float = Field(default=0.0, ge=0, le=50000)
    logged_date: str = Field(default_factory=lambda: date.today().isoformat())


class MealUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=160)
    meal_type: Optional[MealType] = None
    calories: Optional[float] = Field(default=None, ge=0, le=5000)
    protein_g: Optional[float] = Field(default=None, ge=0, le=500)
    carbs_g: Optional[float] = Field(default=None, ge=0, le=1000)
    fat_g: Optional[float] = Field(default=None, ge=0, le=500)
    cost: Optional[float] = Field(default=None, ge=0, le=50000)
    logged_date: Optional[str] = None


class MealOut(BaseModel):
    id: int
    name: str
    meal_type: str
    calories: float
    protein_g: float
    carbs_g: float
    fat_g: float
    cost: float
    logged_date: str

    model_config = {"from_attributes": True}


class PlaceDish(BaseModel):
    name: str
    price: int
    calories: int
    protein_g: int
    carbs_g: int
    fat_g: int
    is_veg: bool
    tags: list[str]


class PlaceOut(BaseModel):
    id: str
    name: str
    category: str  # campus, mess, cafe, food_court, tiffin, street_food
    is_inside_campus: bool = False
    lat: float
    lng: float
    distance_m: int
    avg_price: int
    price_range: str
    rating: float
    is_veg_only: bool
    has_veg: bool
    has_non_veg: bool
    open_now: bool
    address: str
    source: str
    recommended_dish: PlaceDish
    menu_highlights: list[PlaceDish]
    match_score: int = 0
    match_reasons: list[str] = []


class RecommendationRequest(BaseModel):
    lat: float = 28.6892
    lng: float = 77.2116
    radius: int = Field(default=500, ge=100, le=5000)
    budget: Optional[float] = Field(default=None, ge=10, le=5000)
    goal: Optional[HealthGoal] = None
    diet: DietPref = "all"
    craving: str = ""
    category: str = "all"
    room_ingredients: list[str] = []
