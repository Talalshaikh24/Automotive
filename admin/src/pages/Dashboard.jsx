import { useEffect, useState } from "react";
import AdminLayout from "../components/AdminLayout";

const rawApiUrl = (
  import.meta.env.VITE_API_URL || "https://automotive-api-ukza.onrender.com/api"
)
  .trim()
  .replace(/^https?:\/(?!\/)/i, (match) => `${match}/`)
  .replace(/\/+$/, "");

const API_URL = /\/api$/i.test(rawApiUrl) ? rawApiUrl : `${rawApiUrl}/api`;

const CLIENT_URL = (
  import.meta.env.VITE_CLIENT_URL || "https://www.automotive-car.com"
)
  .trim()
  .replace(/^https?:\/(?!\/)/i, (match) => `${match}/`)
  .replace(/\/+$/, "");

export default function Dashboard() {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function verifyAdmin() {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        window.location.replace("/login");
        return;
      }

      try {
        const response = await fetch(`${API_URL}/admin/me`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok || !data.success) {
          localStorage.removeItem("adminToken");
          localStorage.removeItem("token");
          localStorage.removeItem("admin");
          sessionStorage.removeItem("adminToken");
          window.location.replace("/login");
          return;
        }

        if (active) {
          setAdmin(data.admin);
          setError("");
        }
      } catch (err) {
        console.error("Admin verification failed:", err);

        if (active) {
          setError(
            "Unable to connect to the server. Check that your backend is running."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    verifyAdmin();

    return () => {
      active = false;
    };
  }, []);

  function logout() {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("token");
    localStorage.removeItem("admin");
    sessionStorage.removeItem("adminToken");
    window.location.replace("/login");
  }

  if (loading) {
    return (
      <main className="dashboard-loading">
        <p>Verifying admin access...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="dashboard-loading">
        <p>{error}</p>

        <button type="button" onClick={() => window.location.reload()}>
          Retry
        </button>

        <button type="button" onClick={logout}>
          Sign Out
        </button>
      </main>
    );
  }

  return (
    <AdminLayout admin={admin}>
      <section className="dashboard-content">
        <header className="dashboard-header">
          <div>
            <p className="eyebrow">OVERVIEW</p>
            <h1>Dashboard</h1>
            <p className="dashboard-subtitle">
              Welcome back. Manage your garage website from here.
            </p>
          </div>

          <span className="status-pill">
            <span />
            System Online
          </span>
        </header>

        <section className="welcome-panel">
          <div>
            <p className="eyebrow">
              AUTOMOTIVE CAR REP &amp; WASHING DETAILINGS
            </p>

            <h2>Your garage, at a glance.</h2>

            <p>
              Manage website services and customer testimonials from one place.
            </p>
          </div>

          <div className="welcome-symbol">A</div>
        </section>

        <h2 className="section-heading">Management</h2>

        <div className="dashboard-grid">
          <article className="dashboard-card">
            <span className="card-icon">⚙</span>
            <h3>Services</h3>
            <p>
              Add, edit, activate, or hide services displayed on your website.
            </p>
            <a href="/dashboard/services">Manage Services →</a>
          </article>

          <article className="dashboard-card">
            <span className="card-icon">☆</span>
            <h3>Testimonials</h3>
            <p>
              Manage customer feedback displayed on your public website.
            </p>
            <a href="/dashboard/testimonials">
              Manage Testimonials →
            </a>
          </article>

          <article className="dashboard-card">
            <span className="card-icon">↗</span>
            <h3>Public Website</h3>
            <p>
              Open your public garage website and check the customer
              experience.
            </p>
            <a
              href={CLIENT_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              Visit Website ↗
            </a>
          </article>
        </div>

        <footer className="dashboard-footer">
          Automotive Garage Admin <span>•</span> Secure Administration
        </footer>
      </section>
    </AdminLayout>
  );
}