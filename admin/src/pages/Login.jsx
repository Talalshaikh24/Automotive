import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";

const rawApiUrl = (
  import.meta.env.VITE_API_URL || "https://automotive-api-ukza.onrender.com/api"
)
  .trim()
  .replace(/^https?:\/(?!\/)/i, (match) => `${match}/`)
  .replace(/\/+$/, "");

const API_URL = /\/api$/i.test(rawApiUrl) ? rawApiUrl : `${rawApiUrl}/api`;

export default function Login() {
  const navigate = useNavigate();

  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setMessage("");
    setLoading(true);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    try {
      const response = await fetch(`${API_URL}/admin/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          username: loginId.trim(),
          password,
        }),
        signal: controller.signal,
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setMessage(data.message || `Login failed (${response.status}).`);
        return;
      }

      if (!data.token) {
        setMessage("The server did not return an authentication token.");
        return;
      }

      localStorage.setItem("adminToken", data.token);
      localStorage.setItem("token", data.token);

      if (data.admin) {
        localStorage.setItem("admin", JSON.stringify(data.admin));
      }

      navigate("/dashboard", { replace: true });
    } catch (error) {
      console.error("Admin login error:", error);

      if (error.name === "AbortError") {
        setMessage("Login timed out. Render may be waking up—please try again.");
      } else {
        setMessage(
          "Could not complete login. Check your connection and try again."
        );
      }
    } finally {
      clearTimeout(timeoutId);
      setLoading(false);
    }
  };

  return (
    <main className="recovery-page">
      <form className="recovery-card" onSubmit={handleSubmit}>
        <p className="recovery-eyebrow">AUTOMOTIVE GARAGE</p>

        <h1>Admin Login</h1>

        <p className="recovery-description">
          Sign in to manage your garage website.
        </p>

        <label htmlFor="loginId">Email or username</label>

        <input
          id="loginId"
          type="text"
          autoComplete="username"
          placeholder="Enter admin email or username"
          value={loginId}
          onChange={(e) => setLoginId(e.target.value)}
          maxLength={254}
          required
        />

        <label htmlFor="password">Password</label>

        <div className="password-input-wrap">
          <input
            id="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            maxLength={128}
            required
          />

          <button
            type="button"
            className="password-toggle"
            onClick={() => setShowPassword((previous) => !previous)}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>

        <div className="recovery-link-row">
          <Link to="/forgot-password" className="recovery-back">
            Forgot Password?
          </Link>
        </div>

        {message && (
          <p className="recovery-message error" role="alert">
            {message}
          </p>
        )}

        <button type="submit" disabled={loading}>
          {loading ? "Signing in..." : "Login"}
        </button>
      </form>
    </main>
  );
}