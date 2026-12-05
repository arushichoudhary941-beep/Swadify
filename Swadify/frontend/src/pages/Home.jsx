import { useCallback, useEffect, useState } from "react";
import { ArrowRight, Flame, RotateCcw, Sparkles, Wallet } from "lucide-react";
import FilterBar from "../components/home/FilterBar";
import PlaceList from "../components/home/PlaceList";
import PlaceModal from "../components/home/PlaceModal";
import QuestionForm from "../components/home/QuestionForm";
import Button from "../components/common/Button";
import Loader from "../components/common/Loader";
import { useAuth } from "../context/AuthContext";
import { useDashboard } from "../context/DashboardContext";
import { useLocationContext } from "../context/LocationContext";
import { api } from "../services/api";
import { formatCurrency } from "../utils/formatters";

const QUICK_SCENARIOS = [
  {
    id: "campus",
    tag: "Inside Campus",
    title: "Campus Canteen, Mess & Library Point",
    desc: "Quick, cheap meals right inside hostels, blocks & sports ground.",
    craving: "campus",
    budget: 80,
    goal: "weight_maintenance",
    category: "campus",
    ingredients: [],
  },
  {
    id: "protein",
    tag: "Muscle Gain",
    title: "High Protein under ₹100",
    desc: "Find protein-rich meals & bowls near you within ₹100.",
    craving: "High Protein",
    budget: 100,
    goal: "muscle_gain",
    category: "all",
    ingredients: [],
  },
  {
    id: "light",
    tag: "Weight Loss",
    title: "Light & Healthy under ₹70",
    desc: "Calorie-smart tiffin, idli, chaat, and low-oil options.",
    craving: "Light",
    budget: 70,
    goal: "weight_loss",
    category: "all",
    ingredients: [],
  },
  {
    id: "room",
    tag: "Hostel Room",
    title: "Cook with Eggs, Oats & Bread",
    desc: "5–10 minute hostel kettle/pan recipes with room basics.",
    craving: "Quick",
    budget: 60,
    goal: "muscle_gain",
    category: "all",
    ingredients: ["eggs", "oats", "bread"],
  },
];

export default function Home() {
  const { user, isAuthenticated, login } = useAuth();
  const { selectDashboard } = useDashboard();
  const { coords, loading: geoLoading, detectLocation } = useLocationContext();

  const [radius, setRadius] = useState(500);
  const [budget, setBudget] = useState(100);
  const [goal, setGoal] = useState("weight_maintenance");
  const [diet, setDiet] = useState("all");
  const [category, setCategory] = useState("all");
  const [craving, setCraving] = useState("");
  const [roomIngredients, setRoomIngredients] = useState([]);

  const [hasRequested, setHasRequested] = useState(false);
  const [places, setPlaces] = useState([]);
  const [recipes, setRecipes] = useState([]);
  const [summary, setSummary] = useState("");
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [expensePulse, setExpensePulse] = useState(null);
  const [nutritionPulse, setNutritionPulse] = useState(null);

  useEffect(() => {
    if (user) {
      setRadius(user.search_radius || 500);
      setBudget(Math.max(40, Math.round((user.daily_budget || 220) * 0.45)));
      setGoal(user.health_goal || "weight_maintenance");
      setDiet(user.diet_preference || "all");
    }
  }, [user]);

  useEffect(() => {
    if (!isAuthenticated) {
      setExpensePulse(null);
      setNutritionPulse(null);
      return;
    }
    let active = true;
    Promise.all([api.getExpenseSummary(), api.getNutritionSummary()])
      .then(([exp, nutr]) => {
        if (!active) return;
        setExpensePulse(exp);
        setNutritionPulse(nutr);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const fetchRecommendations = useCallback(
    async (overrides = {}) => {
      setLoading(true);
      setError("");
      try {
        const data = await api.getRecommendations({
          lat: coords.lat,
          lng: coords.lng,
          radius: overrides.radius ?? radius,
          budget: overrides.budget ?? budget,
          goal: overrides.goal ?? goal,
          diet: overrides.diet ?? diet,
          craving: overrides.craving ?? craving,
          category: overrides.category ?? category,
          room_ingredients: overrides.room_ingredients ?? roomIngredients,
        });
        setPlaces(data.places || []);
        setRecipes(data.room_recipes || []);
        setSummary(data.summary || "");
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    },
    [coords.lat, coords.lng, radius, budget, goal, diet, craving, category, roomIngredients]
  );

  const handleRequestSuggestions = () => {
    setHasRequested(true);
    fetchRecommendations();
  };

  const handleScenarioClick = (scenario) => {
    const nextCat = scenario.category || "all";
    setCraving(scenario.craving);
    setBudget(scenario.budget);
    setGoal(scenario.goal);
    setCategory(nextCat);
    setRoomIngredients(scenario.ingredients);
    setHasRequested(true);
    fetchRecommendations({
      craving: scenario.craving,
      budget: scenario.budget,
      goal: scenario.goal,
      category: nextCat,
      room_ingredients: scenario.ingredients,
    });
  };

  const handleReset = () => {
    setHasRequested(false);
    setPlaces([]);
    setRecipes([]);
    setSummary("");
    setError("");
  };

  const handleRadiusChange = (nextRadius) => {
    setRadius(nextRadius);
    if (hasRequested) fetchRecommendations({ radius: nextRadius });
  };

  const handleDietChange = (nextDiet) => {
    setDiet(nextDiet);
    if (hasRequested) fetchRecommendations({ diet: nextDiet });
  };

  const handleCategoryChange = (nextCategory) => {
    setCategory(nextCategory);
    if (hasRequested) fetchRecommendations({ category: nextCategory });
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div className="hero-banner">
        <div>
          <div className="page-eyebrow">Swadify • Smart Food Picks</div>
          <h1 className="page-title">
            {user ? `Hungry, ${user.name}?` : "What should you eat right now?"}
          </h1>
          <p className="page-subtitle">
            Tell us your craving and budget — tap Recommend when you want suggestions.
          </p>
        </div>

        <div className="hero-pills">
          <span className="hero-pill">Within {radius >= 1000 ? `${radius / 1000}km` : `${radius}m`}</span>
          <span className="hero-pill">₹{budget} budget</span>
        </div>
      </div>

      <QuestionForm
        budget={budget}
        goal={goal}
        craving={craving}
        roomIngredients={roomIngredients}
        onChangeBudget={setBudget}
        onChangeGoal={setGoal}
        onChangeCraving={setCraving}
        onChangeRoomIngredients={setRoomIngredients}
        onSubmit={handleRequestSuggestions}
        loading={loading}
      />

      <FilterBar
        radius={radius}
        onChangeRadius={handleRadiusChange}
        diet={diet}
        onChangeDiet={handleDietChange}
        category={category}
        onChangeCategory={handleCategoryChange}
        geoLoading={geoLoading}
        onDetectLocation={detectLocation}
      />

      {error && <div className="alert alert-danger">{error}</div>}

      {!hasRequested && !loading && (
        <>
          <div className="grid-2">
            <div className="card" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontWeight: 800 }}>
                  <Wallet size={18} color="var(--accent-deep)" /> Today's Food Budget
                </span>
                {isAuthenticated ? (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => selectDashboard("expenses")}
                  >
                    Open Expenses <ArrowRight size={14} />
                  </button>
                ) : null}
              </div>

              {isAuthenticated && expensePulse ? (
                <>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                    <span className="stat-value">{formatCurrency(expensePulse.today_total)}</span>
                    <span style={{ fontSize: "0.85rem", color: "var(--ink-muted)", fontWeight: 600 }}>
                      of {formatCurrency(expensePulse.daily_budget)} ({expensePulse.percent_used}%)
                    </span>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${Math.min(100, expensePulse.percent_used)}%`,
                        background: "linear-gradient(90deg, #ea580c, #f59e0b)",
                      }}
                    />
                  </div>
                  <div style={{ fontSize: "0.82rem", color: "var(--ink-muted)" }}>
                    {formatCurrency(expensePulse.remaining_today)} left for today
                  </div>
                </>
              ) : (
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                  <span style={{ fontSize: "0.88rem", color: "var(--ink-muted)" }}>
                    Track mess bills, outside food, and daily budget alerts.
                  </span>
                  <Button size="sm" variant="secondary" onClick={() => login("arushi@swadify.app", "demo1234")}>
                    Try Demo Student
                  </Button>
                </div>
              )}
            </div>

            <div className="card" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontWeight: 800 }}>
                  <Flame size={18} color="var(--green)" /> Today's Nutrition
                </span>
                {isAuthenticated ? (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => selectDashboard("nutrition")}
                  >
                    Open Nutrition <ArrowRight size={14} />
                  </button>
                ) : null}
              </div>

              {isAuthenticated && nutritionPulse ? (
                <>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                    <span className="stat-value">{Math.round(nutritionPulse.totals.calories)} kcal</span>
                    <span style={{ fontSize: "0.85rem", color: "var(--ink-muted)", fontWeight: 600 }}>
                      {nutritionPulse.totals.protein_g}g / {nutritionPulse.targets.protein_g}g protein
                    </span>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${Math.min(
                          100,
                          Math.round((nutritionPulse.totals.calories / Math.max(nutritionPulse.targets.calories, 1)) * 100)
                        )}%`,
                        background: "linear-gradient(90deg, #16a34a, #84cc16)",
                      }}
                    />
                  </div>
                  <div style={{ fontSize: "0.82rem", color: "var(--ink-muted)" }}>
                    Daily target: {nutritionPulse.targets.calories} kcal
                  </div>
                </>
              ) : (
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                  <span style={{ fontSize: "0.88rem", color: "var(--ink-muted)" }}>
                    Log hostel meals and track calories, protein, carbs, and fats.
                  </span>
                  <Button size="sm" variant="secondary" onClick={() => selectDashboard("nutrition")}>
                    View Tracker
                  </Button>
                </div>
              )}
            </div>
          </div>

          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 10 }}>
              <h3 style={{ fontSize: "1.08rem", fontWeight: 800 }}>Tap to Ask Swadify</h3>
              <span style={{ fontSize: "0.82rem", color: "var(--ink-muted)" }}>
                Choose a quick prompt to get instant suggestions
              </span>
            </div>
            <div className="grid-2">
              {QUICK_SCENARIOS.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  className="prompt-tile"
                  onClick={() => handleScenarioClick(sc)}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
                    <span className="badge badge-accent">{sc.tag}</span>
                    <ArrowRight size={15} color="var(--accent-deep)" />
                  </div>
                  <strong style={{ fontSize: "1rem", color: "var(--ink)" }}>{sc.title}</strong>
                  <span style={{ fontSize: "0.84rem", color: "var(--ink-muted)" }}>{sc.desc}</span>
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      {hasRequested && summary && !loading && (
        <div
          className="alert alert-success"
          style={{ justifyContent: "space-between", flexWrap: "wrap" }}
        >
          <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
            <Sparkles size={17} />
            <span>{summary}</span>
          </span>
          <Button type="button" variant="ghost" size="sm" onClick={handleReset} style={{ color: "#fed7aa" }}>
            <RotateCcw size={14} /> Clear
          </Button>
        </div>
      )}

      {loading && <Loader text="Finding your best food matches..." />}

      {hasRequested && !loading && (
        <PlaceList
          places={places}
          recipes={recipes}
          onSelectPlace={setSelectedPlace}
        />
      )}

      <PlaceModal place={selectedPlace} onClose={() => setSelectedPlace(null)} />
    </div>
  );
}
