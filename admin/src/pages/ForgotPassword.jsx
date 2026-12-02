import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";

const API_URL = (
  import.meta.env.VITE_API_URL || "https://automotive-api-ukza.onrender.com"
)
  .trim()
  .replace(/^https?:\/(?!\/)/i, (match) => `${match}/`)
  .replace(/\/+$/, "")
  .replace(/\/api$/i, "");

export default function ForgotPassword() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    secretKey: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showSecretKey, setShowSecretKey] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");

    if (!API_URL) {
      setIsError(true);
      setMessage("API URL is not configured. Please contact support.");
      return;
    }

    if (form.newPassword !== form.confirmPassword) {
      setIsError(true);
      setMessage("Passwords do not match.");
      return;
    }

    if (
      form.newPassword.length < 12 ||
      form.newPassword.length > 128
    ) {
      setIsError(true);
      setMessage("Password must be between 12 and 128 characters.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/api/admin/forgot-password`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            email: form.email.trim().toLowerCase(),
            secretKey: form.secretKey,
            newPassword: form.newPassword,
            confirmPassword: form.confirmPassword,
          }),
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Password recovery failed.");
      }

      setIsError(false);
      setMessage("Password reset successful. Redirecting to login...");

      window.setTimeout(() => {
        navigate("/login", { replace: true });
      }, 1500);
    } catch (error) {
      setIsError(true);
      setMessage(
        error.message || "Unable to connect to the server."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="recovery-page">
      <form className="recovery-card" onSubmit={handleSubmit}>
        <p className="recovery-eyebrow">AUTOMOTIVE GARAGE</p>

        <h1>Reset Password</h1>

        <p className="recovery-description">
          Enter your registered email and recovery key to create a new password.
        </p>

        <label htmlFor="email">Admin email</label>
        <input
          id="email"
          type="email"
          name="email"
          autoComplete="username"
          placeholder="Enter registered email"
          value={form.email}
          onChange={handleChange}
          maxLength={254}
          required
        />

        <label htmlFor="secretKey">Recovery key</label>
        <div className="password-input-wrap">
          <input
            id="secretKey"
            type={showSecretKey ? "text" : "password"}
            name="secretKey"
            autoComplete="off"
            placeholder="Enter recovery key"
            value={form.secretKey}
            onChange={handleChange}
            required
          />

          <button
            type="button"
            className="password-toggle"
            onClick={() => setShowSecretKey((previous) => !previous)}
            aria-label={showSecretKey ? "Hide recovery key" : "Show recovery key"}
          >
            {showSecretKey ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>

        <label htmlFor="newPassword">New password</label>
        <div className="password-input-wrap">
          <input
            id="newPassword"
            type={showNewPassword ? "text" : "password"}
            name="newPassword"
            autoComplete="new-password"
            placeholder="At least 12 characters"
            value={form.newPassword}
            onChange={handleChange}
            minLength={12}
            maxLength={128}
            required
          />

          <button
            type="button"
            className="password-toggle"
            onClick={() => setShowNewPassword((previous) => !previous)}
            aria-label={showNewPassword ? "Hide password" : "Show password"}
          >
            {showNewPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>

        <label htmlFor="confirmPassword">Confirm new password</label>
        <div className="password-input-wrap">
          <input
            id="confirmPassword"
            type={showConfirmPassword ? "text" : "password"}
            name="confirmPassword"
            autoComplete="new-password"
            placeholder="Re-enter new password"
            value={form.confirmPassword}
            onChange={handleChange}
            minLength={12}
            maxLength={128}
            required
          />

          <button
            type="button"
            className="password-toggle"
            onClick={() => setShowConfirmPassword((previous) => !previous)}
            aria-label={showConfirmPassword ? "Hide password" : "Show password"}
          >
            {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>

        {message && (
          <p
            className={`recovery-message ${isError ? "error" : ""}`}
            role="status"
          >
            {message}
          </p>
        )}

        <button type="submit" disabled={loading}>
          {loading ? "Resetting..." : "Reset Password"}
        </button>

        <Link className="recovery-back" to="/login">
          Back to Login
        </Link>
      </form>
    </main>
  );
}