from datetime import date, timedelta
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.entities import Expense, User
from app.schemas.schemas import ExpenseCreate, ExpenseOut, ExpenseUpdate

router = APIRouter(prefix="/expenses", tags=["expenses"])


@router.get("", response_model=list[ExpenseOut])
def list_expenses(
    days: int = Query(default=30, ge=1, le=365),
    category: str = Query(default="all"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    cutoff = (date.today() - timedelta(days=days - 1)).isoformat()
    query = (
        db.query(Expense)
        .filter(Expense.user_id == current_user.id, Expense.spent_date >= cutoff)
    )
    if category != "all":
        query = query.filter(Expense.category == category)
    return query.order_by(Expense.spent_date.desc(), Expense.id.desc()).all()


@router.get("/summary")
def expense_summary(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    today_str = date.today().isoformat()
    week_start = (date.today() - timedelta(days=6)).isoformat()

    rows = (
        db.query(Expense)
        .filter(Expense.user_id == current_user.id, Expense.spent_date >= week_start)
        .all()
    )

    today_total = sum(e.amount for e in rows if e.spent_date == today_str)
    weekly_total = sum(e.amount for e in rows)

    by_category = {"mess": 0.0, "outside_food": 0.0, "groceries": 0.0}
    daily_map: dict[str, float] = {}
    for offset in range(6, -1, -1):
        d = (date.today() - timedelta(days=offset)).isoformat()
        daily_map[d] = 0.0

    for e in rows:
        if e.category in by_category:
            by_category[e.category] += e.amount
        if e.spent_date in daily_map:
            daily_map[e.spent_date] += e.amount

    daily_budget = current_user.daily_budget or 250.0
    weekly_budget = daily_budget * 7
    pct_used = round((today_total / daily_budget) * 100, 1) if daily_budget > 0 else 0.0

    alert = None
    if pct_used >= 100:
        alert = {
            "level": "danger",
            "message": f"You have exceeded today's ₹{int(daily_budget)} budget ({pct_used}% used).",
        }
    elif pct_used >= 80:
        alert = {
            "level": "warning",
            "message": f"Heads up: You have used {pct_used}% of today's ₹{int(daily_budget)} budget.",
        }

    daily_series = [{"date": d, "amount": round(amt, 2)} for d, amt in daily_map.items()]

    return {
        "today_total": round(today_total, 2),
        "daily_budget": daily_budget,
        "remaining_today": round(max(0.0, daily_budget - today_total), 2),
        "percent_used": pct_used,
        "weekly_total": round(weekly_total, 2),
        "weekly_budget": weekly_budget,
        "by_category": {k: round(v, 2) for k, v in by_category.items()},
        "daily_series": daily_series,
        "alert": alert,
    }


@router.post("", response_model=ExpenseOut, status_code=status.HTTP_201_CREATED)
def create_expense(
    payload: ExpenseCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    expense = Expense(
        user_id=current_user.id,
        title=payload.title.strip(),
        amount=payload.amount,
        category=payload.category,
        notes=payload.notes.strip(),
        spent_date=payload.spent_date,
    )
    db.add(expense)
    db.commit()
    db.refresh(expense)
    return expense


@router.put("/{expense_id}", response_model=ExpenseOut)
def update_expense(
    expense_id: int,
    payload: ExpenseUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    expense = (
        db.query(Expense)
        .filter(Expense.id == expense_id, Expense.user_id == current_user.id)
        .first()
    )
    if not expense:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Expense not found")

    for key, value in payload.model_dump(exclude_unset=True).items():
        if isinstance(value, str):
            value = value.strip()
        setattr(expense, key, value)

    db.add(expense)
    db.commit()
    db.refresh(expense)
    return expense


@router.delete("/{expense_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_expense(
    expense_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    expense = (
        db.query(Expense)
        .filter(Expense.id == expense_id, Expense.user_id == current_user.id)
        .first()
    )
    if not expense:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Expense not found")
    db.delete(expense)
    db.commit()
    return None
