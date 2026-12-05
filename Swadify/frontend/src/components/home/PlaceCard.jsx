import { MapPin, Star, Utensils } from "lucide-react";
import { PLACE_CATEGORY_LABELS } from "../../utils/formatters";

export default function PlaceCard({ place, onSelect }) {
  const dish = place.recommended_dish;

  return (
    <article
      className="place-card"
      onClick={() => onSelect(place)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") onSelect(place);
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 10,
        }}
      >
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4, flexWrap: "wrap" }}>
            {place.is_inside_campus && (
              <span className="badge badge-accent">Inside Campus</span>
            )}
            <span className="badge badge-muted">
              {PLACE_CATEGORY_LABELS[place.category] || place.category}
            </span>
            <span className={`badge ${place.is_veg_only ? "badge-veg" : "badge-nonveg"}`}>
              {place.is_veg_only ? "Pure Veg" : "Veg & Non-Veg"}
            </span>
          </div>
          <h3 style={{ fontSize: "1.08rem", fontWeight: 800 }}>{place.name}</h3>
        </div>

        <div style={{ textAlign: "right", flexShrink: 0 }}>
          {place.match_score > 0 && (
            <span className="badge badge-accent">{place.match_score}% match</span>
          )}
          <div
            style={{
              marginTop: 5,
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
              fontSize: "0.82rem",
              fontWeight: 700,
            }}
          >
            <Star size={14} fill="#ea580c" color="#ea580c" />
            {place.rating}
          </div>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          gap: 14,
          flexWrap: "wrap",
          fontSize: "0.84rem",
          color: "var(--ink-muted)",
        }}
      >
        <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
          <MapPin size={14} /> {place.distance_m}m away
        </span>
        <span>{place.price_range}</span>
        <span>{place.address}</span>
      </div>

      <div className="dish-spotlight">
        <div>
          <div
            style={{
              fontSize: "0.73rem",
              fontWeight: 800,
              color: "var(--accent-deep)",
              display: "flex",
              alignItems: "center",
              gap: 4,
              letterSpacing: "0.04em",
            }}
          >
            <Utensils size={12} /> RECOMMENDED PICK
          </div>
          <div style={{ fontWeight: 700, fontSize: "0.93rem" }}>{dish.name}</div>
          <div style={{ fontSize: "0.78rem", color: "var(--ink-muted)" }}>
            {dish.calories} kcal • {dish.protein_g}g protein • {dish.carbs_g}g carbs
          </div>
        </div>
        <div
          style={{
            fontFamily: "Outfit, sans-serif",
            fontWeight: 800,
            fontSize: "1.15rem",
            color: "var(--ink)",
          }}
        >
          ₹{dish.price}
        </div>
      </div>

      {place.match_reasons?.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {place.match_reasons.map((reason) => (
            <span
              key={reason}
              style={{
                fontSize: "0.75rem",
                padding: "3px 8px",
                borderRadius: 6,
                background: "var(--surface-alt)",
                color: "var(--ink-muted)",
                fontWeight: 600,
              }}
            >
              ✓ {reason}
            </span>
          ))}
        </div>
      )}
    </article>
  );
}
