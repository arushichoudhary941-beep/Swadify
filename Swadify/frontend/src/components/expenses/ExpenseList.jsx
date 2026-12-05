import { Pencil, Trash2 } from "lucide-react";
import { CATEGORY_LABELS, formatCurrency, formatShortDate } from "../../utils/formatters";
import Button from "../common/Button";

export default function ExpenseList({
  expenses,
  categoryFilter,
  onChangeCategoryFilter,
  onEdit,
  onDelete,
}) {
  return (
    <div className="card" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 10,
        }}
      >
        <h3 style={{ fontSize: "1.1rem", fontWeight: 800 }}>
          Recent Expenses ({expenses.length})
        </h3>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {[
            { id: "all", label: "All" },
            { id: "mess", label: "Mess" },
            { id: "outside_food", label: "Outside Food" },
            { id: "groceries", label: "Groceries" },
          ].map((c) => (
            <button
              key={c.id}
              type="button"
              className={`chip ${categoryFilter === c.id ? "active" : ""}`}
              onClick={() => onChangeCategoryFilter(c.id)}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {expenses.length === 0 ? (
        <p style={{ margin: "8px 0", color: "var(--ink-muted)", fontSize: "0.92rem" }}>
          No food expenses logged yet for this filter.
        </p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {expenses.map((exp) => (
            <div key={exp.id} className="row-item">
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <strong style={{ fontSize: "0.95rem" }}>{exp.title}</strong>
                  <span className="badge badge-muted">
                    {CATEGORY_LABELS[exp.category] || exp.category}
                  </span>
                </div>
                <div style={{ fontSize: "0.8rem", color: "var(--ink-muted)", marginTop: 3 }}>
                  {formatShortDate(exp.spent_date)}
                  {exp.notes ? ` • ${exp.notes}` : ""}
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                <strong style={{ fontSize: "1.02rem" }}>{formatCurrency(exp.amount)}</strong>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => onEdit(exp)}
                  aria-label={`Edit ${exp.title}`}
                >
                  <Pencil size={14} />
                </Button>
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  onClick={() => onDelete(exp.id)}
                  aria-label={`Delete ${exp.title}`}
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
