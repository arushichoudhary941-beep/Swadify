const API_BASE = import.meta.env.VITE_API_URL || "/api";

function getToken() {
  return localStorage.getItem("swadify_token");
}

async function request(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };
  const token = getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 204) return null;

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.detail || "Something went wrong");
  }
  return data;
}

export const api = {
  signup: (payload) =>
    request("/auth/signup", { method: "POST", body: JSON.stringify(payload) }),
  login: (payload) =>
    request("/auth/login", { method: "POST", body: JSON.stringify(payload) }),

  getProfile: () => request("/profile"),
  updateProfile: (payload) =>
    request("/profile", { method: "PUT", body: JSON.stringify(payload) }),

  getNearbyPlaces: (params) => {
    const q = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") q.set(k, String(v));
    });
    return request(`/places/nearby?${q.toString()}`);
  },
  getRecommendations: (payload) =>
    request("/recommendations", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  listExpenses: (days = 30, category = "all") =>
    request(`/expenses?days=${days}&category=${encodeURIComponent(category)}`),
  getExpenseSummary: () => request("/expenses/summary"),
  createExpense: (payload) =>
    request("/expenses", { method: "POST", body: JSON.stringify(payload) }),
  updateExpense: (id, payload) =>
    request(`/expenses/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deleteExpense: (id) => request(`/expenses/${id}`, { method: "DELETE" }),

  getFoodCatalog: (q = "") =>
    request(`/meals/catalog?q=${encodeURIComponent(q)}`),
  listMeals: (loggedDate = "") =>
    request(loggedDate ? `/meals?logged_date=${loggedDate}` : "/meals"),
  getNutritionSummary: (targetDate = "") =>
    request(targetDate ? `/meals/summary?target_date=${targetDate}` : "/meals/summary"),
  createMeal: (payload) =>
    request("/meals", { method: "POST", body: JSON.stringify(payload) }),
  updateMeal: (id, payload) =>
    request(`/meals/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deleteMeal: (id) => request(`/meals/${id}`, { method: "DELETE" }),
};
