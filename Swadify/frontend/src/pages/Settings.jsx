import { ArrowLeft } from "lucide-react";
import Button from "../components/common/Button";
import AuthButton from "../components/settings/AuthButton";
import DashboardPicker from "../components/settings/DashboardPicker";
import ProfileSection from "../components/settings/ProfileSection";
import { useDashboard } from "../context/DashboardContext";

export default function Settings() {
  const { setSettingsOpen } = useDashboard();

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div className="page-header">
        <div>
          <div className="page-eyebrow">Settings & Navigation</div>
          <h1 className="page-title">Dashboards, Profile & Account</h1>
          <p className="page-subtitle">
            Switch between Home, Expenses, and Nutrition, or update your goals and budget.
          </p>
        </div>

        <Button type="button" variant="secondary" onClick={() => setSettingsOpen(false)}>
          <ArrowLeft size={16} /> Back to Dashboard
        </Button>
      </div>

      <DashboardPicker />
      <ProfileSection />
      <AuthButton />
    </div>
  );
}
