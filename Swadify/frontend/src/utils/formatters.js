export function formatCurrency(val) {
  const num = Number(val || 0);
  return `₹${num.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
}

export function formatShortDate(iso) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

export function todayISO() {
  const d = new Date();
  const offset = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - offset).toISOString().slice(0, 10);
}

export const GOAL_LABELS = {
  weight_loss: "Weight Loss",
  muscle_gain: "Muscle Gain",
  weight_maintenance: "Weight Maintenance",
};

export const CATEGORY_LABELS = {
  mess: "Hostel Mess",
  outside_food: "Outside Food",
  groceries: "Groceries & Room",
};

export const PLACE_CATEGORY_LABELS = {
  all: "All Spots (Campus + Nearby)",
  campus: "Inside Campus",
  mess: "Mess",
  tiffin: "Tiffin",
  cafe: "Cafe",
  food_court: "Food Court",
  street_food: "Street Food",
};
