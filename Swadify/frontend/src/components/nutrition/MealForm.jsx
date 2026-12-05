import { useEffect, useState } from "react";
import { Plus, Search } from "lucide-react";
import { api } from "../../services/api";
import { todayISO } from "../../utils/formatters";
import Button from "../common/Button";

export default function MealForm({ onSave }) {
  const [name, setName] = useState("");
  const [mealType, setMealType] = useState("lunch");
  const [calories, setCalories] = useState("");
  const [proteinG, setProteinG] = useState("");
  const [carbsG, setCarbsG] = useState("");
  const [fatG, setFatG] = useState("");
  const [cost, setCost] = useState("");
  const [loggedDate, setLoggedDate] = useState(todayISO());
  const [suggestions, setSuggestions] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      try {
        const res = await api.getFoodCatalog(name);
        if (active) setSuggestions(res.items.slice(0, 6));
      } catch {
        if (active) setSuggestions([]);
      }
    }, 180);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [name]);

  const applyCatalogItem = (item) => {
    setName(item.name);
    setMealType(item.meal_type || "lunch");
    setCalories(String(item.calories));
    setProteinG(String(item.protein_g));
    setCarbsG(String(item.carbs_g));
    setFatG(String(item.fat_g));
    setCost(String(item.avg_cost || 0));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || calories === "") return;
    setSaving(true);
    try {
      await onSave({
        name: name.trim(),
        meal_type: mealType,
        calories: Number(calories) || 0,
        protein_g: Number(proteinG) || 0,
        carbs_g: Number(carbsG) || 0,
        fat_g: Number(fatG) || 0,
        cost: Number(cost) || 0,
        logged_date: loggedDate,
      });
      setName("");
      setCalories("");
      setProteinG("");
      setCarbsG("");
      setFatG("");
      setCost("");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="card" onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div>
        <h3 style={{ fontSize: "1.1rem", fontWeight: 800 }}>Log a Meal</h3>
        <p style={{ margin: "2px 0 0", fontSize: "0.84rem", color: "var(--ink-muted)" }}>
          Pick from the quick hostel food database to auto-fill calories & macros, or enter manually.
        </p>
      </div>

      {suggestions.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
          <span
            style={{
              fontSize: "0.76rem",
              fontWeight: 700,
              color: "var(--ink-muted)",
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
            }}
          >
            <Search size={12} /> Quick fill:
          </span>
          {suggestions.map((item) => (
            <button
              key={item.name}
              type="button"
              className="chip"
              onClick={() => applyCatalogItem(item)}
              title={`${item.calories} kcal • ${item.protein_g}g protein`}
            >
              {item.name} ({item.calories} kcal)
            </button>
          ))}
        </div>
      )}

      <div className="grid-3">
        <div>
          <label className="field-label" htmlFor="meal-name">Food / Meal Name</label>
          <input
            id="meal-name"
            className="input"
            type="text"
            placeholder="e.g., Paneer Bhurji + 2 Roti"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="field-label" htmlFor="meal-type">Meal Slot</label>
          <select
            id="meal-type"
            className="select"
            value={mealType}
            onChange={(e) => setMealType(e.target.value)}
          >
            <option value="breakfast">Breakfast</option>
            <option value="lunch">Lunch</option>
            <option value="snacks">Snacks</option>
            <option value="dinner">Dinner</option>
          </select>
        </div>
        <div>
          <label className="field-label" htmlFor="meal-date">Date</label>
          <input
            id="meal-date"
            className="input"
            type="date"
            value={loggedDate}
            onChange={(e) => setLoggedDate(e.target.value)}
            required
          />
        </div>
      </div>

      <div className="grid-4">
        <div>
          <label className="field-label" htmlFor="meal-cal">Calories (kcal)</label>
          <input
            id="meal-cal"
            className="input"
            type="number"
            min={0}
            value={calories}
            onChange={(e) => setCalories(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="field-label" htmlFor="meal-pro">Protein (g)</label>
          <input
            id="meal-pro"
            className="input"
            type="number"
            min={0}
            step="0.5"
            value={proteinG}
            onChange={(e) => setProteinG(e.target.value)}
          />
        </div>
        <div>
          <label className="field-label" htmlFor="meal-carb">Carbs (g)</label>
          <input
            id="meal-carb"
            className="input"
            type="number"
            min={0}
            step="0.5"
            value={carbsG}
            onChange={(e) => setCarbsG(e.target.value)}
          />
        </div>
        <div>
          <label className="field-label" htmlFor="meal-fat">Fat (g)</label>
          <input
            id="meal-fat"
            className="input"
            type="number"
            min={0}
            step="0.5"
            value={fatG}
            onChange={(e) => setFatG(e.target.value)}
          />
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
        <div style={{ maxWidth: 160 }}>
          <label className="field-label" htmlFor="meal-cost">Cost (₹ optional)</label>
          <input
            id="meal-cost"
            className="input"
            type="number"
            min={0}
            value={cost}
            onChange={(e) => setCost(e.target.value)}
            placeholder="0"
          />
        </div>
        <Button type="submit" disabled={saving}>
          <Plus size={15} />
          {saving ? "Logging..." : "Log Meal"}
        </Button>
      </div>
    </form>
  );
}
