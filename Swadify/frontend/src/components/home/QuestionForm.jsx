import { useState } from "react";
import { ChefHat, Sparkles } from "lucide-react";
import Button from "../common/Button";

const QUICK_CRAVINGS = [
  "High Protein",
  "Budget",
  "Light",
  "Comfort",
  "Quick",
  "Late Night",
];

const QUICK_INGREDIENTS = [
  "eggs",
  "oats",
  "paneer",
  "bread",
  "sprouts",
  "rice",
  "dal",
  "soya chunks",
  "maggi",
  "banana",
];

export default function QuestionForm({
  budget,
  goal,
  craving,
  roomIngredients,
  onChangeBudget,
  onChangeGoal,
  onChangeCraving,
  onChangeRoomIngredients,
  onSubmit,
  loading,
}) {
  const [showRoomMode, setShowRoomMode] = useState(false);

  const toggleIngredient = (ing) => {
    if (roomIngredients.includes(ing)) {
      onChangeRoomIngredients(roomIngredients.filter((item) => item !== ing));
    } else {
      onChangeRoomIngredients([...roomIngredients, ing]);
    }
  };

  return (
    <form
      className="card"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      style={{ display: "flex", flexDirection: "column", gap: 14 }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
        }}
      >
        <div>
          <h2 style={{ fontSize: "1.18rem", fontWeight: 800 }}>
            What should I eat right now?
          </h2>
          <p style={{ margin: "2px 0 0", fontSize: "0.86rem", color: "var(--ink-muted)" }}>
            Enter your meal budget and goal — Swadify ranks nearby spots & hostel recipes.
          </p>
        </div>
        <button
          type="button"
          className={`chip ${showRoomMode ? "chip-accent active" : ""}`}
          onClick={() => setShowRoomMode((v) => !v)}
        >
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <ChefHat size={15} />
            Cook in Room ({roomIngredients.length})
          </span>
        </button>
      </div>

      <div className="grid-3">
        <div>
          <label className="field-label" htmlFor="q-craving">
            Craving or mood
          </label>
          <input
            id="q-craving"
            className="input"
            type="text"
            placeholder="e.g., high protein, dosa, light..."
            value={craving}
            onChange={(e) => onChangeCraving(e.target.value)}
          />
        </div>

        <div>
          <label className="field-label" htmlFor="q-budget">
            Meal budget (₹)
          </label>
          <input
            id="q-budget"
            className="input"
            type="number"
            min={20}
            max={2000}
            value={budget}
            onChange={(e) => onChangeBudget(Number(e.target.value) || 0)}
          />
        </div>

        <div>
          <label className="field-label" htmlFor="q-goal">
            Fitness goal
          </label>
          <select
            id="q-goal"
            className="select"
            value={goal}
            onChange={(e) => onChangeGoal(e.target.value)}
          >
            <option value="weight_maintenance">Weight Maintenance</option>
            <option value="muscle_gain">Muscle Gain (High Protein)</option>
            <option value="weight_loss">Weight Loss (Calorie Smart)</option>
          </select>
        </div>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
        <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--ink-muted)" }}>
          Quick picks:
        </span>
        {QUICK_CRAVINGS.map((item) => {
          const active = craving.toLowerCase() === item.toLowerCase();
          return (
            <button
              key={item}
              type="button"
              className={`chip ${active ? "active" : ""}`}
              onClick={() => onChangeCraving(active ? "" : item)}
            >
              {item}
            </button>
          );
        })}
      </div>

      {showRoomMode && (
        <div
          style={{
            padding: 12,
            borderRadius: 12,
            background: "var(--bg)",
            border: "1px dashed var(--border)",
          }}
        >
          <div
            style={{
              fontSize: "0.82rem",
              fontWeight: 700,
              marginBottom: 8,
              color: "var(--ink)",
            }}
          >
            What ingredients are in your room right now?
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
            {QUICK_INGREDIENTS.map((ing) => (
              <button
                key={ing}
                type="button"
                className={`chip ${roomIngredients.includes(ing) ? "chip-accent active" : ""}`}
                onClick={() => toggleIngredient(ing)}
              >
                {ing}
              </button>
            ))}
          </div>
        </div>
      )}

      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <Button type="submit" disabled={loading}>
          <Sparkles size={16} />
          {loading ? "Finding Best Matches..." : "Recommend Food Now"}
        </Button>
      </div>
    </form>
  );
}
