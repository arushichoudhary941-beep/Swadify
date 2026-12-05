from datetime import date, datetime, timezone
from sqlalchemy import Column, DateTime, Float, ForeignKey, Integer, String
from sqlalchemy.orm import relationship

from app.core.database import Base


def utc_now():
    return datetime.now(timezone.utc)


def today_iso():
    return date.today().isoformat()


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    height_cm = Column(Float, default=170.0, nullable=False)
    weight_kg = Column(Float, default=65.0, nullable=False)
    health_goal = Column(String(40), default="weight_maintenance", nullable=False)
    diet_preference = Column(String(20), default="all", nullable=False)
    daily_budget = Column(Float, default=250.0, nullable=False)
    search_radius = Column(Integer, default=500, nullable=False)
    selected_dashboard = Column(String(30), default="home", nullable=False)
    created_at = Column(DateTime, default=utc_now, nullable=False)

    expenses = relationship("Expense", back_populates="user", cascade="all, delete-orphan")
    meals = relationship("Meal", back_populates="user", cascade="all, delete-orphan")


class Expense(Base):
    __tablename__ = "expenses"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    title = Column(String(160), nullable=False)
    amount = Column(Float, nullable=False)
    category = Column(String(40), default="outside_food", nullable=False)
    notes = Column(String(300), default="", nullable=False)
    spent_date = Column(String(10), default=today_iso, nullable=False, index=True)
    created_at = Column(DateTime, default=utc_now, nullable=False)

    user = relationship("User", back_populates="expenses")


class Meal(Base):
    __tablename__ = "meals"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    name = Column(String(160), nullable=False)
    meal_type = Column(String(30), default="lunch", nullable=False)
    calories = Column(Float, default=0.0, nullable=False)
    protein_g = Column(Float, default=0.0, nullable=False)
    carbs_g = Column(Float, default=0.0, nullable=False)
    fat_g = Column(Float, default=0.0, nullable=False)
    cost = Column(Float, default=0.0, nullable=False)
    logged_date = Column(String(10), default=today_iso, nullable=False, index=True)
    created_at = Column(DateTime, default=utc_now, nullable=False)

    user = relationship("User", back_populates="meals")
