import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, Lock, Sparkles } from "lucide-react";
import Button from "../components/common/Button";
import Loader from "../components/common/Loader";
import ExpenseForm from "../components/expenses/ExpenseForm";
import ExpenseList from "../components/expenses/ExpenseList";
import SpendingChart from "../components/expenses/SpendingChart";
import { useAuth } from "../context/AuthContext";
import { useDashboard } from "../context/DashboardContext";
import { api } from "../services/api";
import { formatCurrency } from "../utils/formatters";

export default function Expenses() {
  const { isAuthenticated, login } = useAuth();
  const { setSettingsOpen } = useDashboard();

  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState(null);
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [editing, setEditing] = useState(null);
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
      const [listRes, summaryRes] = await Promise.all([
        api.listExpenses(30, categoryFilter),
        api.getExpenseSummary(),
      ]);
      setExpenses(listRes);
      setSummary(summaryRes);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, categoryFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSave = async (payload) => {
    setError("");
    if (editing) {
      await api.updateExpense(editing.id, payload);
      setEditing(null);
    } else {
      await api.createExpense(payload);
    }
    await loadData();
  };

  const handleDelete = async (id) => {
    await api.deleteExpense(id);
    if (editing?.id === id) setEditing(null);
    await loadData();
  };

  if (!isAuthenticated) {
    return (
      <div className="card" style={{ textAlign: "center", padding: 36, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
        <Lock size={34} color="var(--accent)" />
        <h2 style={{ fontSize: "1.4rem", fontWeight: 800 }}>Sign in to Track Your Food Expenses</h2>
        <p style={{ margin: 0, maxWidth: 460, color: "var(--ink-muted)" }}>
          Record mess bills, outside food, and groceries with daily & weekly budget alerts.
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
          <div className="page-eyebrow">Dashboard 2 • Budget & Expenses</div>
          <h1 className="page-title">Food Expense Tracker</h1>
          <p className="page-subtitle">
            Monitor daily and weekly spending across hostel mess, outside food, and groceries.
          </p>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {summary?.alert && (
        <div className={`alert ${summary.alert.level === "danger" ? "alert-danger" : "alert-warning"}`}>
          <AlertTriangle size={18} />
          <span>{summary.alert.message}</span>
        </div>
      )}

      {summary && (
        <div className="grid-4">
          <div className="stat-card">
            <div className="stat-label">Today's Spend</div>
            <div className="stat-value">{formatCurrency(summary.today_total)}</div>
            <div className="stat-sub">{summary.percent_used}% of daily budget</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Remaining Today</div>
            <div className="stat-value" style={{ color: summary.remaining_today > 0 ? "var(--green)" : "var(--red)" }}>
              {formatCurrency(summary.remaining_today)}
            </div>
            <div className="stat-sub">Daily cap: {formatCurrency(summary.daily_budget)}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">7-Day Total</div>
            <div className="stat-value">{formatCurrency(summary.weekly_total)}</div>
            <div className="stat-sub">Weekly target: {formatCurrency(summary.weekly_budget)}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Today's Budget Bar</div>
            <div className="stat-value" style={{ fontSize: "1.1rem", marginBottom: 10 }}>
              {Math.min(100, Math.round(summary.percent_used))}% used
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width: `${Math.min(100, summary.percent_used)}%`,
                  background:
                    summary.percent_used >= 100
                      ? "var(--red)"
                      : summary.percent_used >= 80
                      ? "var(--amber)"
                      : "var(--green)",
                }}
              />
            </div>
          </div>
        </div>
      )}

      <ExpenseForm
        editing={editing}
        onSave={handleSave}
        onCancelEdit={() => setEditing(null)}
      />

      {loading ? (
        <Loader text="Loading expense reports..." />
      ) : (
        <>
          <SpendingChart summary={summary} />
          <ExpenseList
            expenses={expenses}
            categoryFilter={categoryFilter}
            onChangeCategoryFilter={setCategoryFilter}
            onEdit={setEditing}
            onDelete={handleDelete}
          />
        </>
      )}
    </div>
  );
}
