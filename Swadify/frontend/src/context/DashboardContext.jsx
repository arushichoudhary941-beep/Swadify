import { createContext, useContext, useEffect, useState } from "react";
import { useAuth } from "./AuthContext";

const DashboardContext = createContext(null);

export function DashboardProvider({ children }) {
  const { user, updateProfile } = useAuth();
  const [selectedDashboard, setSelectedDashboard] = useState(
    () => localStorage.getItem("swadify_dashboard") || "home"
  );
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    if (user?.selected_dashboard) {
      setSelectedDashboard(user.selected_dashboard);
      localStorage.setItem("swadify_dashboard", user.selected_dashboard);
    }
  }, [user?.selected_dashboard]);

  const selectDashboard = async (name) => {
    setSelectedDashboard(name);
    localStorage.setItem("swadify_dashboard", name);
    setSettingsOpen(false);
    if (user) {
      try {
        await updateProfile({ selected_dashboard: name });
      } catch {
        // Keep local switch responsive even if offline
      }
    }
  };

  return (
    <DashboardContext.Provider
      value={{
        selectedDashboard,
        selectDashboard,
        settingsOpen,
        setSettingsOpen,
        toggleSettings: () => setSettingsOpen((prev) => !prev),
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard() {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error("useDashboard must be used inside DashboardProvider");
  return ctx;
}
