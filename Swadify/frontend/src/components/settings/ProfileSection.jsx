import { useEffect, useState } from "react";
import { Check, Save } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import Button from "../common/Button";

export default function ProfileSection() {
  const { user, isAuthenticated, updateProfile } = useAuth();
  const [form, setForm] = useState({
    name: "",
    height_cm: 170,
    weight_kg: 65,
    health_goal: "weight_maintenance",
    diet_preference: "all",
    daily_budget: 250,
    search_radius: 500,
  });
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || "",
        height_cm: user.height_cm ?? 170,
        weight_kg: user.weight_kg ?? 65,
        health_goal: user.health_goal || "weight_maintenance",
        diet_preference: user.diet_preference || "all",
        daily_budget: user.daily_budget ?? 250,
        search_radius: user.search_radius ?? 500,
      });
    }
  }, [user]);

  if (!isAuthenticated) {
    return (
      <div className="card">
        <h3 style={{ fontSize: "1.12rem", fontWeight: 800 }}>Profile & Goals</h3>
        <p style={{ margin: "6px 0 0", fontSize: "0.9rem", color: "var(--ink-muted)" }}>
          Sign in below to save your height, weight, fitness goal, daily food budget, and default search radius.
        </p>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg("");
    setError("");
    try {
      await updateProfile({
        name: form.name,
        height_cm: Number(form.height_cm),
        weight_kg: Number(form.weight_kg),
        health_goal: form.health_goal,
        diet_preference: form.diet_preference,
        daily_budget: Number(form.daily_budget),
        search_radius: Number(form.search_radius),
      });
      setSavedMsg("Profile & nutrition targets updated.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="card" onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
        <div>
          <h3 style={{ fontSize: "1.12rem", fontWeight: 800 }}>Profile & Goals</h3>
          <p style={{ margin: "2px 0 0", fontSize: "0.84rem", color: "var(--ink-muted)" }}>
            BMI: <strong>{user.bmi}</strong> • Daily target: <strong>{user.target_calories} kcal</strong> ({user.target_protein_g}g protein)
          </p>
        </div>
      </div>

      {savedMsg && (
        <div className="alert alert-success">
          <Check size={16} /> {savedMsg}
        </div>
      )}
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="grid-3">
        <div>
          <label className="field-label" htmlFor="prof-name">Name</label>
          <input
            id="prof-name"
            className="input"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
        </div>
        <div>
          <label className="field-label" htmlFor="prof-height">Height (cm)</label>
          <input
            id="prof-height"
            className="input"
            type="number"
            min={100}
            max={250}
            value={form.height_cm}
            onChange={(e) => setForm({ ...form, height_cm: e.target.value })}
            required
          />
        </div>
        <div>
          <label className="field-label" htmlFor="prof-weight">Weight (kg)</label>
          <input
            id="prof-weight"
            className="input"
            type="number"
            min={30}
            max={250}
            value={form.weight_kg}
            onChange={(e) => setForm({ ...form, weight_kg: e.target.value })}
            required
          />
        </div>
      </div>

      <div className="grid-4">
        <div>
          <label className="field-label" htmlFor="prof-goal">Health Goal</label>
          <select
            id="prof-goal"
            className="select"
            value={form.health_goal}
            onChange={(e) => setForm({ ...form, health_goal: e.target.value })}
          >
            <option value="weight_loss">Weight Loss</option>
            <option value="muscle_gain">Muscle Gain</option>
            <option value="weight_maintenance">Weight Maintenance</option>
          </select>
        </div>
        <div>
          <label className="field-label" htmlFor="prof-diet">Diet</label>
          <select
            id="prof-diet"
            className="select"
            value={form.diet_preference}
            onChange={(e) => setForm({ ...form, diet_preference: e.target.value })}
          >
            <option value="all">All (Veg & Non-Veg)</option>
            <option value="veg">Vegetarian Only</option>
            <option value="non_veg">Non-Veg Preferred</option>
          </select>
        </div>
        <div>
          <label className="field-label" htmlFor="prof-budget">Daily Budget (₹)</label>
          <input
            id="prof-budget"
            className="input"
            type="number"
            min={20}
            value={form.daily_budget}
            onChange={(e) => setForm({ ...form, daily_budget: e.target.value })}
            required
          />
        </div>
        <div>
          <label className="field-label" htmlFor="prof-radius">Default Radius (m)</label>
          <select
            id="prof-radius"
            className="select"
            value={form.search_radius}
            onChange={(e) => setForm({ ...form, search_radius: Number(e.target.value) })}
          >
            <option value={300}>300m</option>
            <option value={500}>500m (Default)</option>
            <option value={1000}>1000m (1km)</option>
            <option value={2000}>2000m (2km)</option>
          </select>
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <Button type="submit" disabled={saving}>
          <Save size={15} />
          {saving ? "Saving..." : "Save Profile"}
        </Button>
      </div>
    </form>
  );
}
