from contextlib import asynccontextmanager
from datetime import date, timedelta
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.database import Base, SessionLocal, engine
from app.core.security import hash_password
from app.models.entities import Expense, Meal, User
from app.routers import auth, expenses, meals, places, profile, recommendations


def seed_demo_data():
    """Seed a demo hostel student account once if database is empty."""
    db = SessionLocal()
    try:
        if db.query(User).filter(User.email == "arushi@swadify.app").first():
            return
        demo = User(
            name="Arushi",
            email="arushi@swadify.app",
            password_hash=hash_password("demo1234"),
            height_cm=165.0,
            weight_kg=58.0,
            health_goal="muscle_gain",
            diet_preference="all",
            daily_budget=220.0,
            search_radius=500,
            selected_dashboard="home",
        )
        db.add(demo)
        db.commit()
        db.refresh(demo)

        today = date.today()
        sample_expenses = [
            Expense(user_id=demo.id, title="Hostel Mess Lunch Thali", amount=65, category="mess", notes="Dal, roti, sabzi, curd", spent_date=today.isoformat()),
            Expense(user_id=demo.id, title="Poha & Chai Breakfast", amount=35, category="outside_food", notes="Near library gate", spent_date=today.isoformat()),
            Expense(user_id=demo.id, title="Boiled Eggs & Bananas", amount=55, category="groceries", notes="Room snacks", spent_date=today.isoformat()),
            Expense(user_id=demo.id, title="Campus Protein Bowl", amount=135, category="outside_food", notes="Post-gym dinner", spent_date=(today - timedelta(days=1)).isoformat()),
            Expense(user_id=demo.id, title="Mess Dinner", amount=65, category="mess", notes="Rajma chawal", spent_date=(today - timedelta(days=1)).isoformat()),
            Expense(user_id=demo.id, title="Peanut Butter & Oats", amount=180, category="groceries", notes="Weekly room stock", spent_date=(today - timedelta(days=2)).isoformat()),
            Expense(user_id=demo.id, title="Dakshin Idli Sambar", amount=45, category="outside_food", notes="Morning tiffin", spent_date=(today - timedelta(days=3)).isoformat()),
        ]
        sample_meals = [
            Meal(user_id=demo.id, name="Poha with Peanuts + 2 Boiled Eggs", meal_type="breakfast", calories=465, protein_g=21, carbs_g=54, fat_g=18, cost=55, logged_date=today.isoformat()),
            Meal(user_id=demo.id, name="Hostel Mess Veg Thali", meal_type="lunch", calories=610, protein_g=18, carbs_g=90, fat_g=17, cost=65, logged_date=today.isoformat()),
            Meal(user_id=demo.id, name="Banana & Peanut Butter Toast", meal_type="snacks", calories=340, protein_g=12, carbs_g=45, fat_g=13, cost=35, logged_date=today.isoformat()),
            Meal(user_id=demo.id, name="Grilled Chicken Rice Bowl", meal_type="dinner", calories=560, protein_g=40, carbs_g=60, fat_g=14, cost=135, logged_date=(today - timedelta(days=1)).isoformat()),
            Meal(user_id=demo.id, name="Paneer Bhurji + 2 Roti", meal_type="lunch", calories=540, protein_g=26, carbs_g=46, fat_g=26, cost=95, logged_date=(today - timedelta(days=2)).isoformat()),
        ]
        db.add_all(sample_expenses + sample_meals)
        db.commit()
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    seed_demo_data()
    yield


app = FastAPI(title=settings.APP_NAME, version=settings.VERSION, lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(profile.router)
app.include_router(places.router)
app.include_router(recommendations.router)
app.include_router(expenses.router)
app.include_router(meals.router)


@app.get("/health")
def health_check():
    return {"status": "ok", "app": settings.APP_NAME}
