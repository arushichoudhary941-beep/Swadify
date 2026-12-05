import { formatShortDate } from "../../utils/formatters";

export default function MacroChart({ summary }) {
  if (!summary) return null;
  const { totals, targets, weekly_series = [] } = summary;

  const macroBars = [
    {
      label: "Protein",
      val: totals.protein_g,
      target: targets.protein_g,
      unit: "g",
      color: "#16a34a",
    },
    {
      label: "Carbs",
      val: totals.carbs_g,
      target: targets.carbs_g,
      unit: "g",
      color: "#ea580c",
    },
    {
      label: "Fat",
      val: totals.fat_g,
      target: targets.fat_g,
      unit: "g",
      color: "#eab308",
    },
  ];

  const maxKcal = Math.max(targets.calories, ...weekly_series.map((d) => d.calories), 1);

  return (
    <div className="grid-2">
      <div className="card" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <h3 style={{ fontSize: "1.05rem", fontWeight: 800 }}>Today's Macro Targets</h3>
        {macroBars.map((m) => {
          const pct = Math.min(100, Math.round((m.val / Math.max(m.target, 1)) * 100));
          return (
            <div key={m.label} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.88rem" }}>
                <strong>{m.label}</strong>
                <span>
                  {m.val}
                  {m.unit} / {m.target}
                  {m.unit} ({pct}%)
                </span>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${pct}%`, background: m.color }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <h3 style={{ fontSize: "1.05rem", fontWeight: 800 }}>7-Day Calorie Trend</h3>
          <span style={{ fontSize: "0.78rem", color: "var(--ink-muted)" }}>
            Goal: {targets.calories} kcal/day
          </span>
        </div>

        <div className="bar-chart">
          {weekly_series.map((day) => {
            const pct = Math.max(4, Math.round((day.calories / maxKcal) * 100));
            return (
              <div key={day.date} className="bar-col">
                <span style={{ fontSize: "0.7rem", fontWeight: 700, color: "var(--ink-muted)" }}>
                  {day.calories > 0 ? Math.round(day.calories) : "—"}
                </span>
                <div
                  className="bar-rect"
                  style={{
                    height: `${pct}%`,
                    background: "linear-gradient(180deg, #4ade80 0%, #16a34a 100%)",
                  }}
                  title={`${day.date}: ${Math.round(day.calories)} kcal`}
                />
                <span style={{ fontSize: "0.72rem", color: "var(--ink-muted)" }}>
                  {formatShortDate(day.date).split(" ")[0]}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
