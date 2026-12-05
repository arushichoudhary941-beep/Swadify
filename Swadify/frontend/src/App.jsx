import Navbar from "./components/Navbar";
import Loader from "./components/common/Loader";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { DashboardProvider, useDashboard } from "./context/DashboardContext";
import { LocationProvider } from "./context/LocationContext";
import Expenses from "./pages/Expenses";
import Home from "./pages/Home";
import Nutrition from "./pages/Nutrition";
import Settings from "./pages/Settings";

function ActiveView() {
  const { loading } = useAuth();
  const { selectedDashboard, settingsOpen } = useDashboard();

  if (loading) {
    return <Loader text="Starting Swadify..." />;
  }

  if (settingsOpen) {
    return <Settings />;
  }

  if (selectedDashboard === "expenses") return <Expenses />;
  if (selectedDashboard === "nutrition") return <Nutrition />;
  return <Home />;
}

export default function App() {
  return (
    <AuthProvider>
      <LocationProvider>
        <DashboardProvider>
          <div className="app-shell">
            <Navbar />
            <main className="main-content">
              <ActiveView />
            </main>
          </div>
        </DashboardProvider>
      </LocationProvider>
    </AuthProvider>
  );
}
