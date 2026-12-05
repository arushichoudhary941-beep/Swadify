import { useEffect, useRef } from "react";
import L from "leaflet";

export default function MapView({ coords, radius, places, onSelectPlace }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layerGroupRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [coords.lat, coords.lng],
      zoom: 15,
      scrollWheelZoom: false,
    });

    L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
      attribution: "&copy; OpenStreetMap &copy; CARTO",
      maxZoom: 19,
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    // User location marker & snowy-blue search radius circle
    L.circle([coords.lat, coords.lng], {
      radius,
      color: "#38bdf8",
      fillColor: "#38bdf8",
      fillOpacity: 0.08,
      weight: 2,
      dashArray: "6 6",
    }).addTo(group);

    L.circleMarker([coords.lat, coords.lng], {
      radius: 9,
      color: "#f8fafc",
      weight: 3,
      fillColor: "#38bdf8",
      fillOpacity: 1,
    })
      .bindPopup(`<strong>You are here</strong><br/>${coords.label}`)
      .addTo(group);

    places.forEach((place) => {
      const markerColor = place.is_veg_only ? "#34d399" : "#f59e0b";
      const marker = L.circleMarker([place.lat, place.lng], {
        radius: 8,
        color: "#0b0f17",
        weight: 2.5,
        fillColor: markerColor,
        fillOpacity: 0.95,
      });

      marker.bindTooltip(
        `${place.name} • ₹${place.recommended_dish.price} (${place.distance_m}m)`,
        { direction: "top" }
      );
      marker.on("click", () => onSelectPlace(place));
      marker.addTo(group);
    });

    const zoom = radius <= 400 ? 16 : radius <= 800 ? 15 : radius <= 1500 ? 14 : 13;
    map.setView([coords.lat, coords.lng], zoom, { animate: true });
  }, [coords, radius, places, onSelectPlace]);

  return (
    <div style={{ position: "relative" }}>
      <div ref={containerRef} className="map-container" />
      <div
        style={{
          position: "absolute",
          bottom: 12,
          left: 12,
          zIndex: 400,
          background: "rgba(7, 11, 20, 0.9)",
          color: "var(--snow)",
          padding: "6px 10px",
          borderRadius: 10,
          fontSize: "0.76rem",
          fontWeight: 600,
          border: "1px solid var(--border)",
          display: "flex",
          gap: 10,
        }}
      >
        <span>🔵 You</span>
        <span>🟢 Pure Veg</span>
        <span>🟠 Veg + Non-Veg</span>
      </div>
    </div>
  );
}
