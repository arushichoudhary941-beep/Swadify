import { Settings } from "lucide-react";
import { useDashboard } from "../context/DashboardContext";

export default function Navbar() {
  const { settingsOpen, toggleSettings, setSettingsOpen } = useDashboard();

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <button
          type="button"
          className="brand-btn"
          onClick={() => setSettingsOpen(false)}
          title="Back to active dashboard"
        >
          <span className="brand-logo">
            <img
              src="/swadify-icon.png"
              alt="Swadify logo"
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
            />
          </span>
          <span className="brand-title">Swadify</span>
        </button>

        <button
          type="button"
          className={`settings-icon-btn ${settingsOpen ? "active" : ""}`}
          onClick={toggleSettings}
          aria-label="Open Settings"
          title="Settings & Dashboards"
        >
          <Settings size={20} />
        </button>
      </div>
    </header>
  );
}
