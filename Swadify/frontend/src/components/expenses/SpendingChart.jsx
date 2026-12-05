import { CATEGORY_LABELS, formatCurrency, formatShortDate } from "../../utils/formatters";

const CAT_COLORS = {
  mess: "#16a34a",
  outside_food: "#ea580c",
  groceries: "#d97706",
};

export default function SpendingChart({ summary }) {
  if (!summary) return null;

  const { daily_series = [], by_category = {}, daily_budget = 250 } = summary;
  const maxDaily = Math.max(daily_budget, ...daily_series.map((d) => d.amount), 1);
  const totalCat = Object.values(by_category).reduce((a, b) => a + b, 0) || 1;

  return (
    <div className="grid-2">
      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <h3 style={{ fontSize: "1.05rem", fontWeight: 800 }}>Last 7 Days Spending</h3>
          <span style={{ fontSize: "0.78rem", color: "var(--ink-muted)" }}>
            Daily budget: {formatCurrency(daily_budget)}
          </span>
        </div>

        <div className="bar-chart">
          {daily_series.map((day) => {
            const pct = Math.max(4, Math.round((day.amount / maxDaily) * 100));
            const over = day.amount > daily_budget;
            return (
              <div key={day.date} className="bar-col">
                <span style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--ink-muted)" }}>
                  {day.amount > 0 ? `₹${Math.round(day.amount)}` : "—"}
                </span>
                <div
                  className="bar-rect"
                  style={{
                    height: `${pct}%`,
                    background: over
                      ? "var(--red)"
                      : "linear-gradient(180deg, #fb923c 0%, #ea580c 100%)",
                  }}
                  title={`${day.date}: ${formatCurrency(day.amount)}`}
                />
                <span style={{ fontSize: "0.72rem", color: "var(--ink-muted)" }}>
                  {formatShortDate(day.date).split(" ")[0]}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="card" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <h3 style={{ fontSize: "1.05rem", fontWeight: 800 }}>Weekly Category Split</h3>
        {Object.entries(by_category).map(([cat, amount]) => {
          const pct = Math.round((amount / totalCat) * 100);
          return (
            <div key={cat} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.88rem" }}>
                <strong>{CATEGORY_LABELS[cat] || cat}</strong>
                <span>
                  {formatCurrency(amount)} ({pct}%)
                </span>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{
                    width: `${pct}%`,
                    background: CAT_COLORS[cat] || "var(--accent)",
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
