import { Crosshair } from "lucide-react";
import { PLACE_CATEGORY_LABELS } from "../../utils/formatters";
import Button from "../common/Button";

const RADII = [300, 500, 1000, 2000];

export default function FilterBar({
  radius,
  onChangeRadius,
  diet,
  onChangeDiet,
  category,
  onChangeCategory,
  geoLoading,
  onDetectLocation,
}) {
  return (
    <div
      className="card"
      style={{
        padding: "14px 16px",
        display: "flex",
        flexWrap: "wrap",
        gap: 12,
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
        <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--ink-muted)" }}>
          Distance:
        </span>
        {RADII.map((r) => (
          <button
            key={r}
            type="button"
            className={`chip ${radius === r ? "chip-accent active" : ""}`}
            onClick={() => onChangeRadius(r)}
          >
            {r >= 1000 ? `${r / 1000}km` : `${r}m`}
          </button>
        ))}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
        {[
          { id: "all", label: "All" },
          { id: "veg", label: "Veg" },
          { id: "non_veg", label: "Non-Veg" },
        ].map((d) => (
          <button
            key={d.id}
            type="button"
            className={`chip ${diet === d.id ? "active" : ""}`}
            onClick={() => onChangeDiet(d.id)}
          >
            {d.label}
          </button>
        ))}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <select
          className="select"
          style={{ width: "auto", padding: "7px 12px", fontSize: "0.84rem" }}
          value={category}
          onChange={(e) => onChangeCategory(e.target.value)}
          aria-label="Filter by food spot type"
        >
          {Object.entries(PLACE_CATEGORY_LABELS).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>

        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={onDetectLocation}
          disabled={geoLoading}
          title="Refresh your location quietly in the background"
        >
          <Crosshair size={14} />
          {geoLoading ? "Updating..." : "Refresh"}
        </Button>
      </div>
    </div>
  );
}
