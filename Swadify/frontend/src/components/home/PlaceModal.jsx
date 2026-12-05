import { useState } from "react";
import { Check, MapPin, PlusCircle, Star } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useDashboard } from "../../context/DashboardContext";
import { api } from "../../services/api";
import { PLACE_CATEGORY_LABELS, todayISO } from "../../utils/formatters";
import Button from "../common/Button";
import Modal from "../common/Modal";

export default function PlaceModal({ place, onClose }) {
  const { isAuthenticated } = useAuth();
  const { setSettingsOpen } = useDashboard();
  const [loggedDish, setLoggedDish] = useState("");
  const [busyDish, setBusyDish] = useState("");
  const [error, setError] = useState("");

  if (!place) return null;

  const handleLogDish = async (dish) => {
    if (!isAuthenticated) {
      onClose();
      setSettingsOpen(true);
      return;
    }
    setBusyDish(dish.name);
    setError("");
    try {
      const today = todayISO();
      const expenseCategory =
        place.category === "mess" || place.category === "campus" ? "mess" : "outside_food";
      await Promise.all([
        api.createMeal({
          name: `${dish.name} (${place.name})`,
          meal_type: "lunch",
          calories: dish.calories,
          protein_g: dish.protein_g,
          carbs_g: dish.carbs_g,
          fat_g: dish.fat_g,
          cost: dish.price,
          logged_date: today,
        }),
        api.createExpense({
          title: `${dish.name} @ ${place.name}`,
          amount: dish.price,
          category: expenseCategory,
          notes: `${place.distance_m}m away`,
          spent_date: today,
        }),
      ]);
      setLoggedDish(dish.name);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyDish("");
    }
  };

  return (
    <Modal open={Boolean(place)} onClose={onClose} title={place.name}>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
          <span className="badge badge-muted">
            {PLACE_CATEGORY_LABELS[place.category] || place.category}
          </span>
          <span className={`badge ${place.is_veg_only ? "badge-veg" : "badge-nonveg"}`}>
            {place.is_veg_only ? "Pure Veg" : "Veg & Non-Veg"}
          </span>
          <span className="badge badge-accent">
            <Star size={12} fill="currentColor" /> {place.rating}
          </span>
          <span style={{ fontSize: "0.84rem", color: "var(--ink-muted)" }}>
            <MapPin size={13} style={{ verticalAlign: "-2px" }} /> {place.distance_m}m • {place.address}
          </span>
        </div>

        <div style={{ fontSize: "0.8rem", color: "var(--ink-muted)" }}>
          Source: <strong>{place.source}</strong> • Typical price: <strong>{place.price_range}</strong>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}
        {loggedDish && (
          <div className="alert alert-success">
            <Check size={16} />
            Logged "{loggedDish}" to both Nutrition & Expenses!
          </div>
        )}

        <div>
          <h4 style={{ fontSize: "1rem", fontWeight: 800, marginBottom: 10 }}>
            Menu Highlights & Macros
          </h4>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {place.menu_highlights.map((dish) => (
              <div key={dish.name} className="row-item" style={{ alignItems: "center" }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span
                      style={{
                        width: 9,
                        height: 9,
                        borderRadius: "50%",
                        background: dish.is_veg ? "var(--green)" : "var(--red)",
                        display: "inline-block",
                      }}
                    />
                    <strong style={{ fontSize: "0.95rem" }}>{dish.name}</strong>
                  </div>
                  <div style={{ fontSize: "0.8rem", color: "var(--ink-muted)", marginTop: 3 }}>
                    {dish.calories} kcal • {dish.protein_g}g protein • {dish.carbs_g}g carbs • {dish.fat_g}g fat
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
                  <strong style={{ fontSize: "1rem" }}>₹{dish.price}</strong>
                  <Button
                    size="sm"
                    variant={loggedDish === dish.name ? "secondary" : "primary"}
                    disabled={busyDish === dish.name}
                    onClick={() => handleLogDish(dish)}
                  >
                    <PlusCircle size={14} />
                    {isAuthenticated ? "Log Meal & ₹" : "Sign in to Log"}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
}
