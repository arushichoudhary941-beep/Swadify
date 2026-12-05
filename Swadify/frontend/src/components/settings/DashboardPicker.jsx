import { Compass, Salad, Wallet } from "lucide-react";
import { useDashboard } from "../../context/DashboardContext";

const DASHBOARDS = [
  {
    id: "home",
    title: "Food Discovery",
    desc: "What to eat right now, nearby map, radius & goal-based recommendations.",
    icon: Compass,
  },
  {
    id: "expenses",
    title: "Expenses & Budget",
    desc: "Daily/weekly food spending tracker, budget alerts, and category charts.",
    icon: Wallet,
  },
  {
    id: "nutrition",
    title: "Nutrition & Macros",
    desc: "Meal logger with hostel food database, calorie & protein tracking.",
    icon: Salad,
  },
];

export default function DashboardPicker() {
  const { selectedDashboard, selectDashboard } = useDashboard();

  return (
    <div className="card" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div>
        <h3 style={{ fontSize: "1.12rem", fontWeight: 800 }}>Choose Active Dashboard</h3>
        <p style={{ margin: "2px 0 0", fontSize: "0.86rem", color: "var(--ink-muted)" }}>
          Swadify displays one focused dashboard at a time. Select one to switch immediately.
        </p>
      </div>

      <div className="dashboard-picker-grid">
        {DASHBOARDS.map((d) => {
          const Icon = d.icon;
          const active = selectedDashboard === d.id;
          return (
            <button
              key={d.id}
              type="button"
              className={`picker-card ${active ? "selected" : ""}`}
              onClick={() => selectDashboard(d.id)}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                <span
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 10,
                    background: active ? "var(--accent-deep)" : "var(--surface)",
                    color: active ? "#fff" : "var(--ink)",
                    display: "grid",
                    placeItems: "center",
                  }}
                >
                  <Icon size={18} />
                </span>
                {active && <span className="badge badge-accent">Active</span>}
              </div>
              <div style={{ fontFamily: "Outfit, sans-serif", fontWeight: 800, fontSize: "1.05rem" }}>
                {d.title}
              </div>
              <p style={{ margin: "5px 0 0", fontSize: "0.83rem", color: "var(--ink-muted)", lineHeight: 1.4 }}>
                {d.desc}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
