
import {
  FaTachometerAlt,
  FaWrench,
  FaStar,
  FaCarSide,
  FaSignOutAlt,
} from "react-icons/fa";

import { NavLink, useNavigate } from "react-router-dom";

const links = [
  {
    label: "Dashboard",
    path: "/dashboard",
    icon: <FaTachometerAlt />,
  },
  {
    label: "Services",
    path: "/dashboard/services",
    icon: <FaWrench />,
  },
  {
    label: "Testimonials",
    path: "/dashboard/testimonials",
    icon: <FaStar />,
  },
];

const CLIENT_URL = (
  import.meta.env.VITE_CLIENT_URL || "http://localhost:5173"
).replace(/\/+$/, "");

export default function AdminLayout({ children, admin }) {
  const navigate = useNavigate();

  function logout() {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("token");
    localStorage.removeItem("admin");

    sessionStorage.removeItem("adminToken");

    navigate("/login", { replace: true });
  }

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar" aria-label="Admin sidebar">
        <div className="admin-brand">
          <div className="admin-brand-icon">
            <FaCarSide />
          </div>

          <div className="admin-brand-text">
            <h2>Automotive</h2>
            <span>GARAGE ADMIN</span>
          </div>
        </div>

        <p className="admin-nav-label">MAIN MENU</p>

        <nav className="admin-nav" aria-label="Admin navigation">
          {links.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.path === "/dashboard"}
              className={({ isActive }) =>
                `admin-nav-link${isActive ? " active" : ""}`
              }
            >
              <span className="admin-nav-icon">{link.icon}</span>
              <span>{link.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-profile">
            <div className="admin-profile-avatar">
              {(admin?.username || "A").charAt(0).toUpperCase()}
            </div>

            <div className="admin-profile-details">
              <strong>{admin?.username || "Administrator"}</strong>
              <span>Administrator</span>
            </div>
          </div>

          <a
            className="admin-sidebar-link"
            href={CLIENT_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            <FaCarSide />
            <span>View Website</span>
          </a>

          <button
            className="admin-logout-button"
            type="button"
            onClick={logout}
          >
            <FaSignOutAlt />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <main className="admin-main">{children}</main>
    </div>
  );
}
