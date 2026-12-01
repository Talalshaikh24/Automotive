
import { useCallback, useEffect, useState } from "react";
import AdminLayout from "../components/AdminLayout";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const ICON_OPTIONS = [
  { value: "wrench", label: "🔧 General Repair" },
  { value: "car-front", label: "🚘 Car Service" },
  { value: "droplets", label: "💧 Car Washing" },
  { value: "disc-3", label: "🛞 Wheel & Brake Service" },
  { value: "settings", label: "⚙️ Engine Service" },
  { value: "battery-charging", label: "🔋 Battery Service" },
  { value: "wind", label: "🌬️ AC Service" },
  { value: "shield-check", label: "🛡️ Ceramic Coating" },
  { value: "sparkles", label: "✨ Car Detailing" },
  { value: "paintbrush", label: "🎨 Painting" },
  { value: "gauge", label: "📊 Diagnostics" },
  { value: "circle-check", label: "✅ Inspection" },
  { value: "car", label: "🚗 Vehicle Care" },
  { value: "lightbulb", label: "💡 Electrical Service" },
  { value: "cog", label: "⚙️ Mechanical Service" },
  { value: "spray-can", label: "🧴 Polishing" },
  { value: "fan", label: "🌀 Cooling System" },
  { value: "disc", label: "⭕ Wheel Care" },
  { value: "clock", label: "⏱️ General Maintenance" },
  { value: "shield", label: "🛡️ Protection" },
];

const emptyForm = {
  name: "",
  description: "",
  price: "",
  icon: "wrench",
  order: 1,
  active: true,
};

function clearAdminSession() {
  localStorage.removeItem("adminToken");
  localStorage.removeItem("token");
  localStorage.removeItem("admin");
  sessionStorage.removeItem("adminToken");
}

export default function Services() {
  const [services, setServices] = useState([]);
  const [form, setForm] = useState({ ...emptyForm });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const request = useCallback(async (path, options = {}) => {
    const token = localStorage.getItem("adminToken");

    if (!token) {
      window.location.replace("/login");
      throw new Error("Please sign in again.");
    }

    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...options.headers,
      },
    });

    let data = {};

    try {
      data = await response.json();
    } catch {
      // The server did not return JSON.
    }

    if (response.status === 401 || response.status === 403) {
      clearAdminSession();
      window.location.replace("/login");
      throw new Error("Your session expired. Please sign in again.");
    }

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Request failed.");
    }

    return data;
  }, []);

  const loadServices = useCallback(async () => {
    try {
      const data = await request("/api/services/admin/all");
      setServices(data.services || []);
      setError("");
    } catch (err) {
      setError(err.message || "Unable to load services.");
    } finally {
      setLoading(false);
    }
  }, [request]);

  useEffect(() => {
    let cancelled = false;

    const fetchInitialData = async () => {
      try {
        const data = await request("/api/services/admin/all");

        if (cancelled) return;

        setServices(data.services || []);
        setError("");
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Unable to load services.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchInitialData();

    return () => {
      cancelled = true;
    };
  }, [request]);

  function handleChange(event) {
    const { name, value, type, checked } = event.target;

    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function resetForm() {
    setForm({ ...emptyForm });
    setEditingId(null);
  }

  function startEdit(service) {
    setEditingId(service._id);

    setForm({
      name: service.name || "",
      description: service.description || "",
      price: String(service.price ?? ""),
      icon: service.icon || "wrench",
      order: service.order ?? 1,
      active: service.active ?? true,
    });

    setError("");
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (saving) return;

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const payload = {
        ...form,
        name: form.name.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        order: Number(form.order),
      };

      const data = await request(
        editingId ? `/api/services/${editingId}` : "/api/services",
        {
          method: editingId ? "PUT" : "POST",
          body: JSON.stringify(payload),
        }
      );

      setMessage(data.message || "Service saved successfully.");
      resetForm();
      await loadServices();
    } catch (err) {
      setError(err.message || "Unable to save service.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(service) {
    setBusyId(service._id);
    setError("");
    setMessage("");

    try {
      const data = await request(`/api/services/${service._id}`, {
        method: "PUT",
        body: JSON.stringify({ active: !service.active }),
      });

      setMessage(
        data.message ||
          (service.active ? "Service hidden." : "Service activated.")
      );

      await loadServices();
    } catch (err) {
      setError(err.message || "Unable to update service.");
    } finally {
      setBusyId("");
    }
  }

  async function deleteService(service) {
    const confirmed = window.confirm(
      `Permanently delete "${service.name}"? This cannot be undone.`
    );

    if (!confirmed) return;

    setBusyId(service._id);
    setError("");
    setMessage("");

    try {
      const data = await request(`/api/services/${service._id}`, {
        method: "DELETE",
      });

      setMessage(data.message || "Service deleted successfully.");

      if (editingId === service._id) {
        resetForm();
      }

      await loadServices();
    } catch (err) {
      setError(err.message || "Unable to delete service.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <AdminLayout>
      <main className="management-page">
        <header className="management-header">
          <div>
            <p className="eyebrow">AUTOMOTIVE GARAGE</p>
            <h1>Services Management</h1>
            <p className="management-subtitle">
              Manage services displayed on your public website.
            </p>
          </div>

          <button
            type="button"
            className="secondary-button"
            onClick={loadServices}
            disabled={loading}
          >
            ↻ Refresh
          </button>
        </header>

        {error && (
          <p className="management-alert error" role="alert">
            {error}
          </p>
        )}

        {message && (
          <p className="management-alert success" role="status">
            {message}
          </p>
        )}

        <section className="management-panel">
          <h2>{editingId ? "Edit Service" : "Add New Service"}</h2>

          <form onSubmit={handleSubmit} className="service-form">
            <div className="form-field">
              <label htmlFor="service-name">Service Name</label>
              <input
                id="service-name"
                name="name"
                value={form.name}
                onChange={handleChange}
                minLength={2}
                maxLength={100}
                placeholder="e.g. Premium Car Wash"
                required
                disabled={saving}
              />
            </div>

            <div className="form-field">
              <label htmlFor="service-price">Price (₹)</label>
              <input
                id="service-price"
                name="price"
                type="number"
                min="0"
                max="10000000"
                step="0.01"
                value={form.price}
                onChange={handleChange}
                placeholder="e.g. 1500"
                required
                disabled={saving}
              />
            </div>

            <div className="form-field full-width">
              <label htmlFor="service-description">Description</label>
              <textarea
                id="service-description"
                name="description"
                value={form.description}
                onChange={handleChange}
                minLength={10}
                maxLength={2000}
                rows={4}
                placeholder="Describe what's included in this service..."
                required
                disabled={saving}
              />
            </div>

            <div className="form-field">
              <label htmlFor="service-icon">Choose Service Icon</label>
              <select
                id="service-icon"
                name="icon"
                value={form.icon}
                onChange={handleChange}
                className="icon-select"
                disabled={saving}
              >
                {ICON_OPTIONS.map((icon) => (
                  <option key={icon.value} value={icon.value}>
                    {icon.label}
                  </option>
                ))}
              </select>
              <p className="field-hint">Selected icon: {form.icon}</p>
            </div>

            <div className="form-field">
              <label htmlFor="service-order">Display Order</label>
              <input
                id="service-order"
                name="order"
                type="number"
                min="0"
                step="1"
                value={form.order}
                onChange={handleChange}
                required
                disabled={saving}
              />
              <p className="field-hint">Lower numbers appear first.</p>
            </div>

            <label className="active-toggle full-width">
              <input
                type="checkbox"
                name="active"
                checked={form.active}
                onChange={handleChange}
                disabled={saving}
              />
              Show this service on the public website
            </label>

            <div className="form-actions full-width">
              <button
                type="submit"
                className="primary-button"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Save Changes"
                    : "Add Service"}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="secondary-button"
                  onClick={resetForm}
                  disabled={saving}
                >
                  Cancel Edit
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="management-panel">
          <div className="list-heading">
            <div>
              <h2>All Services</h2>
              <p>{services.length} services in your database</p>
            </div>
          </div>

          {loading ? (
            <p className="empty-state">Loading services...</p>
          ) : services.length === 0 ? (
            <p className="empty-state">
              No services found. Add your first service above.
            </p>
          ) : (
            <div className="service-list">
              {services.map((service) => {
                const selectedIcon = ICON_OPTIONS.find(
                  (icon) => icon.value === service.icon
                );

                return (
                  <article className="service-row" key={service._id}>
                    <div className="service-details">
                      <div className="service-name-line">
                        <span className="service-icon-preview">
                          {selectedIcon?.label.split(" ")[0] || "🔧"}
                        </span>

                        <h3>{service.name}</h3>

                        <span
                          className={`service-badge ${
                            service.active ? "is-active" : "is-inactive"
                          }`}
                        >
                          {service.active ? "Active" : "Hidden"}
                        </span>
                      </div>

                      <p>{service.description}</p>

                      <div className="service-meta">
                        <strong>
                          ₹{Number(service.price).toLocaleString("en-IN")}
                        </strong>
                        <span>Order: {service.order ?? 0}</span>
                        <span>Icon: {service.icon || "wrench"}</span>
                      </div>
                    </div>

                    <div className="service-actions">
                      <button
                        type="button"
                        className="secondary-button"
                        onClick={() => startEdit(service)}
                        disabled={Boolean(busyId)}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="secondary-button"
                        onClick={() => toggleActive(service)}
                        disabled={Boolean(busyId)}
                      >
                        {busyId === service._id
                          ? "Please wait..."
                          : service.active
                            ? "Hide"
                            : "Activate"}
                      </button>

                      <button
                        type="button"
                        className="danger-button"
                        onClick={() => deleteService(service)}
                        disabled={Boolean(busyId)}
                      >
                        {busyId === service._id ? "Please wait..." : "Delete"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </AdminLayout>
  );
}
