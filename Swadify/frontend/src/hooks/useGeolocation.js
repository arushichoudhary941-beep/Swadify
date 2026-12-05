import { useCallback, useEffect, useState } from "react";

export const CAMPUS_PRESETS = [
  { id: "north-campus", label: "Delhi North Campus", lat: 28.6892, lng: 77.2116 },
  { id: "koramangala", label: "Bengaluru Koramangala", lat: 12.9352, lng: 77.6245 },
  { id: "powai", label: "Mumbai Powai (IIT Area)", lat: 19.1334, lng: 72.9133 },
  { id: "pilani", label: "Pilani Hostel Zone", lat: 28.3639, lng: 75.587 },
];

export function useGeolocation() {
  const [coords, setCoords] = useState({
    lat: CAMPUS_PRESETS[0].lat,
    lng: CAMPUS_PRESETS[0].lng,
    label: CAMPUS_PRESETS[0].label,
    source: "preset",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const detectLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser; using campus preset.");
      return;
    }
    setLoading(true);
    setError("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
          label: "Current GPS Location",
          source: "gps",
        });
        setLoading(false);
      },
      () => {
        setError("Location permission denied — showing preset student campus area.");
        setLoading(false);
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  }, []);

  useEffect(() => {
    // Attempt silent detection once on mount without blocking UI
    if (navigator.permissions && navigator.geolocation) {
      navigator.permissions
        .query({ name: "geolocation" })
        .then((res) => {
          if (res.state === "granted") detectLocation();
        })
        .catch(() => {});
    }
  }, [detectLocation]);

  const selectPreset = useCallback((presetId) => {
    const found = CAMPUS_PRESETS.find((p) => p.id === presetId);
    if (found) {
      setError("");
      setCoords({
        lat: found.lat,
        lng: found.lng,
        label: found.label,
        source: "preset",
      });
    }
  }, []);

  return { coords, loading, error, detectLocation, selectPreset };
}
