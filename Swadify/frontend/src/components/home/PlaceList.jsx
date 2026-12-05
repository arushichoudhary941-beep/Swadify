import PlaceCard from "./PlaceCard";

export default function PlaceList({ places, recipes, onSelectPlace }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "baseline",
            marginBottom: 12,
          }}
        >
          <h3 style={{ fontSize: "1.15rem", fontWeight: 800 }}>
            Nearby Recommendations ({places.length})
          </h3>
          <span style={{ fontSize: "0.82rem", color: "var(--ink-muted)" }}>
            Click any spot for menu & quick meal logging
          </span>
        </div>

        {places.length === 0 ? (
          <div className="card" style={{ textAlign: "center", padding: 28 }}>
            <p style={{ margin: 0, fontWeight: 700 }}>
              No spots found within this radius and filter combination.
            </p>
            <p style={{ margin: "6px 0 0", color: "var(--ink-muted)", fontSize: "0.9rem" }}>
              Try increasing the radius to 1km or switching diet to All.
            </p>
          </div>
        ) : (
          <div className="grid-2">
            {places.map((place) => (
              <PlaceCard key={place.id} place={place} onSelect={onSelectPlace} />
            ))}
          </div>
        )}
      </div>

      {recipes && recipes.length > 0 && (
        <div>
          <h3 style={{ fontSize: "1.15rem", fontWeight: 800, marginBottom: 12 }}>
            Hostel & Room Recipe Ideas
          </h3>
          <div className="grid-2">
            {recipes.map((rec) => (
              <div key={rec.id} className="card" style={{ padding: 16 }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 8,
                    marginBottom: 6,
                  }}
                >
                  <span className={`badge ${rec.is_veg ? "badge-veg" : "badge-nonveg"}`}>
                    {rec.is_veg ? "Veg" : "Non-Veg"}
                  </span>
                  <span className="badge badge-accent">
                    {rec.prep_minutes} min • ~₹{rec.estimated_cost}
                  </span>
                </div>
                <h4 style={{ fontSize: "1.02rem", fontWeight: 800 }}>{rec.name}</h4>
                <p style={{ margin: "4px 0 8px", fontSize: "0.82rem", color: "var(--ink-muted)" }}>
                  {rec.calories} kcal • {rec.protein_g}g protein • {rec.carbs_g}g carbs • {rec.fat_g}g fat
                </p>
                {rec.matched_ingredients?.length > 0 && (
                  <p style={{ margin: "0 0 8px", fontSize: "0.8rem", color: "var(--green)", fontWeight: 700 }}>
                    You have: {rec.matched_ingredients.join(", ")}
                  </p>
                )}
                <ol
                  style={{
                    margin: 0,
                    paddingLeft: 18,
                    fontSize: "0.84rem",
                    color: "var(--ink-muted)",
                    display: "flex",
                    flexDirection: "column",
                    gap: 3,
                  }}
                >
                  {rec.steps.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
