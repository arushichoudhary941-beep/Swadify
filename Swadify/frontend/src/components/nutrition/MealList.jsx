import { Trash2 } from "lucide-react";
import { formatShortDate } from "../../utils/formatters";
import Button from "../common/Button";

const SLOT_LABELS = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  snacks: "Snacks",
  dinner: "Dinner",
};

export default function MealList({ meals, onDelete }) {
  return (
    <div className="card" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <h3 style={{ fontSize: "1.1rem", fontWeight: 800 }}>
        Logged Meals ({meals.length})
      </h3>

      {meals.length === 0 ? (
        <p style={{ margin: "6px 0", color: "var(--ink-muted)", fontSize: "0.92rem" }}>
          No meals logged for this date yet. Use the form above to record your intake.
        </p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {meals.map((meal) => (
            <div key={meal.id} className="row-item">
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <strong style={{ fontSize: "0.95rem" }}>{meal.name}</strong>
                  <span className="badge badge-accent">
                    {SLOT_LABELS[meal.meal_type] || meal.meal_type}
                  </span>
                </div>
                <div style={{ fontSize: "0.8rem", color: "var(--ink-muted)", marginTop: 3 }}>
                  {formatShortDate(meal.logged_date)} • {meal.protein_g}g P • {meal.carbs_g}g C •{" "}
                  {meal.fat_g}g F{meal.cost > 0 ? ` • ₹${meal.cost}` : ""}
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                <strong style={{ fontSize: "0.98rem" }}>{Math.round(meal.calories)} kcal</strong>
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  onClick={() => onDelete(meal.id)}
                  aria-label={`Delete ${meal.name}`}
                >
                  <Trash2 size={14} />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
