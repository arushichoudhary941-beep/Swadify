import { useEffect, useState } from "react";
import { Plus, Save, X } from "lucide-react";
import { todayISO } from "../../utils/formatters";
import Button from "../common/Button";

export default function ExpenseForm({ editing, onSave, onCancelEdit }) {
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("mess");
  const [spentDate, setSpentDate] = useState(todayISO());
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (editing) {
      setTitle(editing.title);
      setAmount(String(editing.amount));
      setCategory(editing.category);
      setSpentDate(editing.spent_date);
      setNotes(editing.notes || "");
    } else {
      setTitle("");
      setAmount("");
      setCategory("mess");
      setSpentDate(todayISO());
      setNotes("");
    }
  }, [editing]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !amount) return;
    setSaving(true);
    try {
      await onSave({
        title: title.trim(),
        amount: Number(amount),
        category,
        spent_date: spentDate,
        notes: notes.trim(),
      });
      if (!editing) {
        setTitle("");
        setAmount("");
        setNotes("");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="card" onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <h3 style={{ fontSize: "1.1rem", fontWeight: 800 }}>
          {editing ? "Edit Food Expense" : "Add Food Expense"}
        </h3>
        {editing && (
          <Button type="button" variant="ghost" size="sm" onClick={onCancelEdit}>
            <X size={15} /> Cancel
          </Button>
        )}
      </div>

      <div className="grid-2">
        <div>
          <label className="field-label" htmlFor="exp-title">Item / Place</label>
          <input
            id="exp-title"
            className="input"
            type="text"
            placeholder="e.g., Hostel Mess Thali, Milk & Eggs"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="field-label" htmlFor="exp-amount">Amount (₹)</label>
          <input
            id="exp-amount"
            className="input"
            type="number"
            min={1}
            step="0.5"
            placeholder="65"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
        </div>
      </div>

      <div className="grid-3">
        <div>
          <label className="field-label" htmlFor="exp-cat">Category</label>
          <select
            id="exp-cat"
            className="select"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="mess">Hostel Mess</option>
            <option value="outside_food">Outside Food</option>
            <option value="groceries">Groceries & Room</option>
          </select>
        </div>

        <div>
          <label className="field-label" htmlFor="exp-date">Date</label>
          <input
            id="exp-date"
            className="input"
            type="date"
            value={spentDate}
            onChange={(e) => setSpentDate(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="field-label" htmlFor="exp-notes">Notes (optional)</label>
          <input
            id="exp-notes"
            className="input"
            type="text"
            placeholder="e.g., Dinner with friends"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <Button type="submit" disabled={saving}>
          {editing ? <Save size={15} /> : <Plus size={15} />}
          {saving ? "Saving..." : editing ? "Update Expense" : "Add Expense"}
        </Button>
      </div>
    </form>
  );
}
