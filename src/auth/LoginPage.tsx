import { FormEvent, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../app/config";
import { getDefaultRouteByRole, getErrorMessage } from "../app/utils";
import { LoadingSpinner } from "../components/shared/LoadingSpinner";

type LoginResponse = {
  token?: string;
  accessToken?: string;
  jwt?: string;
  user?: {
    role?: string;
  };
  data?: {
    token?: string;
    accessToken?: string;
    jwt?: string;
    user?: {
      role?: string;
    };
  };
  message?: string;
};

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [selectedRole, setSelectedRole] = useState("USER");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const endpoint = mode === "register" ? "/auth/register" : "/auth/login";
      const registrationResponse = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(
          mode === "register"
            ? {
                name,
                email,
                password,
                role: selectedRole
              }
            : {
                email,
                password
              }
        )
      });

      const payload = (await registrationResponse.json()) as LoginResponse;

      if (!registrationResponse.ok) {
        throw new Error(payload.message || "Login failed.");
      }

      const token =
        payload.token || payload.accessToken || payload.jwt || payload.data?.token || payload.data?.accessToken || payload.data?.jwt;

      if (!token) {
        throw new Error("Token missing in login response.");
      }

      localStorage.setItem("token", token);

      const role = payload.user?.role || payload.data?.user?.role;

      if (role) {
        localStorage.setItem("userRole", role);
      }

      const from = (location.state as { from?: string } | null)?.from;
      navigate(from || getDefaultRouteByRole(role || "USER"), { replace: true });
    } catch (submissionError) {
      setError(getErrorMessage(submissionError));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-layout">
        <section className="login-card">
          <span className="eyebrow">Device Punar.io</span>
          <h1>Device Punar.io</h1>
          <p>Sign in to your role-based workspace.</p>

          <div className="login-tabs">
            <button
              type="button"
              className={mode === "login" ? "primary-button" : "ghost-button"}
              onClick={() => setMode("login")}
            >
              Login
            </button>
            <button
              type="button"
              className={mode === "register" ? "primary-button" : "ghost-button"}
              onClick={() => setMode("register")}
            >
              Register
            </button>
          </div>

          <form className="card-stack" onSubmit={handleSubmit}>
            {mode === "register" ? (
              <>
                <div className="field">
                  <label htmlFor="name">Full Name</label>
                  <input id="name" value={name} onChange={(event) => setName(event.target.value)} required />
                </div>
                <div className="field">
                  <label htmlFor="role">Role</label>
                  <select id="role" value={selectedRole} onChange={(event) => setSelectedRole(event.target.value)}>
                    <option value="USER">USER</option>
                    <option value="COLLECTOR">COLLECTOR</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </div>
              </>
            ) : null}
            <div className="field">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                placeholder="collector@ewaste.io"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                placeholder="Enter password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </div>

            {error ? <div className="message error">{error}</div> : null}

            <button className="primary-button" type="submit" disabled={loading}>
              {loading ? <LoadingSpinner small label="Authenticating" /> : null}
              {loading ? (mode === "register" ? "Creating account" : "Signing in") : mode === "register" ? "Create Account" : "Login"}
            </button>
          </form>
        </section>

        <aside className="login-side">
          <span className="eyebrow">Workspace</span>
          <h2>Fast role-based access</h2>
          <div className="feature-list">
            <div className="feature-chip">User submissions</div>
            <div className="feature-chip">Collector verification</div>
            <div className="feature-chip">OCR reports</div>
            <div className="feature-chip">Live rewards</div>
          </div>
        </aside>
      </div>
    </div>
  );
}
