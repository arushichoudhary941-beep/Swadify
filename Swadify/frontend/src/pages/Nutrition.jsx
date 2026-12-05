import { useCallback, useEffect, useState } from "react";
import { Lock, Sparkles } from "lucide-react";
import Button from "../components/common/Button";
import Loader from "../components/common/Loader";
import MacroChart from "../components/nutrition/MacroChart";
import MealForm from "../components/nutrition/MealForm";
import MealList from "../components/nutrition/MealList";
import { useAuth } from "../context/AuthContext";
import { useDashboard } from "../context/DashboardContext";
import { api } from "../services/api";
import { GOAL_LABELS, todayISO } from "../utils/formatters";

export default function Nutrition() {
  const { user, isAuthenticated, login } = useAuth();
  const { setSettingsOpen } = useDashboard();

  const [selectedDate, setSelectedDate] = useState(todayISO());
  const [meals, setMeals] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const [mealsRes, summaryRes] = await Promise.all([
        api.listMeals(selectedDate),
        api.getNutritionSummary(selectedDate),
      ]);
      setMeals(mealsRes);
      setSummary(summaryRes);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, selectedDate]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreateMeal = async (payload) => {
    setError("");
    await api.createMeal(payload);
    if (payload.logged_date !== selectedDate) {
      setSelectedDate(payload.logged_date);
    } else {
      await loadData();
    }
  };

  const handleDeleteMeal = async (id) => {
    await api.deleteMeal(id);
    await loadData();
  };

  if (!isAuthenticated) {
    return (
      <div className="card" style={{ textAlign: "center", padding: 36, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
        <Lock size={34} color="var(--green)" />
        <h2 style={{ fontSize: "1.4rem", fontWeight: 800 }}>Sign in to Track Meals & Macros</h2>
        <p style={{ margin: 0, maxWidth: 460, color: "var(--ink-muted)" }}>
          Log daily meals with instant calorie, protein, carb, and fat lookups tailored to your fitness goal.
        </p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
          <Button onClick={() => setSettingsOpen(true)}>Open Settings & Login</Button>
          <Button variant="secondary" onClick={() => login("arushi@swadify.app", "demo1234")}>
            <Sparkles size={15} /> Try Demo Student
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div className="page-header">
        <div>
          <div className="page-eyebrow">Dashboard 3 • Nutrition & Macros</div>
          <h1 className="page-title">Daily Nutrition Tracker</h1>
          <p className="page-subtitle">
            Goal: <strong>{GOAL_LABELS[user?.health_goal] || "Maintenance"}</strong> • Target{" "}
            <strong>{summary?.targets?.calories ?? user?.target_calories} kcal</strong>/day
          </p>
        </div>

        <div>
          <label className="field-label" htmlFor="nutr-date">Viewing date</label>
          <input
            id="nutr-date"
            className="input"
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {summary && (
        <div className="grid-4">
          <div className="stat-card">
            <div className="stat-label">Calories</div>
            <div className="stat-value">{Math.round(summary.totals.calories)}</div>
            <div className="stat-sub">Target: {summary.targets.calories} kcal</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Protein</div>
            <div className="stat-value" style={{ color: "var(--green)" }}>
              {summary.totals.protein_g}g
            </div>
            <div className="stat-sub">Target: {summary.targets.protein_g}g</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Carbs</div>
            <div className="stat-value" style={{ color: "var(--accent)" }}>
              {summary.totals.carbs_g}g
            </div>
            <div className="stat-sub">Target: {summary.targets.carbs_g}g</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Fat</div>
            <div className="stat-value" style={{ color: "var(--blue)" }}>
              {summary.totals.fat_g}g
            </div>
            <div className="stat-sub">Target: {summary.targets.fat_g}g</div>
          </div>
        </div>
      )}

      <MealForm onSave={handleCreateMeal} />

      {loading ? (
        <Loader text="Calculating macros and trends..." />
      ) : (
        <>
          <MacroChart summary={summary} />
          <MealList meals={meals} onDelete={handleDeleteMeal} />
        </>
      )}
    </div>
  );
}
