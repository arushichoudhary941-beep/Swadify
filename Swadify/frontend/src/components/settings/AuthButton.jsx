import { useState } from "react";
import { LogIn, LogOut, Sparkles, UserPlus } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import Button from "../common/Button";

export default function AuthButton() {
  const { user, isAuthenticated, login, signup, logout } = useAuth();
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (mode === "login") {
        await login(email, password);
      } else {
        await signup({ name, email, password });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleDemoLogin = async () => {
    setBusy(true);
    setError("");
    try {
      await login("arushi@swadify.app", "demo1234");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (isAuthenticated) {
    return (
      <div
        className="card"
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        <div>
          <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--green)" }}>
            SIGNED IN
          </div>
          <h3 style={{ fontSize: "1.1rem", fontWeight: 800 }}>{user.name}</h3>
          <div style={{ fontSize: "0.85rem", color: "var(--ink-muted)" }}>{user.email}</div>
        </div>
        <Button type="button" variant="danger" onClick={logout}>
          <LogOut size={16} /> Logout
        </Button>
      </div>
    );
  }

  return (
    <div className="card" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 10,
        }}
      >
        <div>
          <h3 style={{ fontSize: "1.12rem", fontWeight: 800 }}>
            {mode === "login" ? "Login to Swadify" : "Create Student Account"}
          </h3>
          <p style={{ margin: "2px 0 0", fontSize: "0.85rem", color: "var(--ink-muted)" }}>
            Save expenses, meal logs, and personalized nutrition targets.
          </p>
        </div>

        <Button type="button" variant="secondary" size="sm" onClick={handleDemoLogin} disabled={busy}>
          <Sparkles size={14} /> Try Demo Student (Arushi)
        </Button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div className={mode === "signup" ? "grid-3" : "grid-2"}>
          {mode === "signup" && (
            <div>
              <label className="field-label" htmlFor="auth-name">Full Name</label>
              <input
                id="auth-name"
                className="input"
                type="text"
                placeholder="Palak"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}
          <div>
            <label className="field-label" htmlFor="auth-email">Email</label>
            <input
              id="auth-email"
              className="input"
              type="email"
              placeholder="student@college.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="field-label" htmlFor="auth-pass">Password</label>
            <input
              id="auth-pass"
              className="input"
              type="password"
              placeholder="Min 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              setMode(mode === "login" ? "signup" : "login");
              setError("");
            }}
          >
            {mode === "login" ? "Need an account? Sign up" : "Already have an account? Login"}
          </button>

          <Button type="submit" disabled={busy}>
            {mode === "login" ? <LogIn size={16} /> : <UserPlus size={16} />}
            {busy ? "Please wait..." : mode === "login" ? "Login" : "Sign Up"}
          </Button>
        </div>
      </form>
    </div>
  );
}
