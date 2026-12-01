
import { useCallback, useEffect, useState } from "react";
import AdminLayout from "../components/AdminLayout";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

function clearAdminSession() {
  localStorage.removeItem("adminToken");
  localStorage.removeItem("token");
  localStorage.removeItem("admin");
  sessionStorage.removeItem("adminToken");
}

export default function Testimonials() {
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [filter, setFilter] = useState("all");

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

  const loadTestimonials = useCallback(async () => {
    try {
      const data = await request("/api/testimonials/admin/all");
      setTestimonials(data.testimonials || []);
      setError("");
    } catch (err) {
      setError(err.message || "Unable to load testimonials.");
    } finally {
      setLoading(false);
    }
  }, [request]);

  useEffect(() => {
    let cancelled = false;

    const fetchInitialData = async () => {
      try {
        const data = await request("/api/testimonials/admin/all");

        if (cancelled) return;

        setTestimonials(data.testimonials || []);
        setError("");
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Unable to load testimonials.");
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

  async function toggleApproval(review) {
    setBusyId(review._id);
    setError("");
    setMessage("");

    try {
      const data = await request(
        `/api/testimonials/${review._id}/approval`,
        {
          method: "PATCH",
          body: JSON.stringify({ approved: !review.approved }),
        }
      );

      setMessage(data.message || "Review status updated.");
      await loadTestimonials();
    } catch (err) {
      setError(err.message || "Unable to update review.");
    } finally {
      setBusyId("");
    }
  }

  async function deleteReview(review) {
    const confirmed = window.confirm(
      `Permanently delete the review from ${review.name}?`
    );

    if (!confirmed) return;

    setBusyId(review._id);
    setError("");
    setMessage("");

    try {
      const data = await request(`/api/testimonials/${review._id}`, {
        method: "DELETE",
      });

      setMessage(data.message || "Review deleted.");
      await loadTestimonials();
    } catch (err) {
      setError(err.message || "Unable to delete review.");
    } finally {
      setBusyId("");
    }
  }

  const filteredTestimonials = testimonials.filter((review) => {
    if (filter === "published") return review.approved;
    if (filter === "hidden") return !review.approved;
    return true;
  });

  const publishedCount = testimonials.filter(
    (review) => review.approved
  ).length;

  const hiddenCount = testimonials.length - publishedCount;

  return (
    <AdminLayout>
      <div className="management-page">
        <header className="management-header">
          <div>
            <p className="eyebrow">AUTOMOTIVE GARAGE</p>
            <h1>Testimonials</h1>
            <p className="management-subtitle">
              Manage customer feedback displayed on your website.
            </p>
          </div>

          <button
            className="secondary-button"
            type="button"
            onClick={() => {
              setError("");
              setLoading(true);
              loadTestimonials();
            }}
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

        <section className="testimonial-stats">
          <article className="testimonial-stat">
            <span>Total Reviews</span>
            <strong>{testimonials.length}</strong>
          </article>

          <article className="testimonial-stat">
            <span>Published</span>
            <strong className="published-number">{publishedCount}</strong>
          </article>

          <article className="testimonial-stat">
            <span>Hidden</span>
            <strong className="hidden-number">{hiddenCount}</strong>
          </article>
        </section>

        <section className="management-panel">
          <div className="testimonial-toolbar">
            <h2>Customer Reviews</h2>

            <select
              className="testimonial-filter"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              aria-label="Filter testimonials"
            >
              <option value="all">All Reviews</option>
              <option value="published">Published</option>
              <option value="hidden">Hidden</option>
            </select>
          </div>

          {loading ? (
            <p className="empty-state">Loading reviews...</p>
          ) : filteredTestimonials.length === 0 ? (
            <p className="empty-state">
              No reviews found for this filter.
            </p>
          ) : (
            <div className="testimonial-list">
              {filteredTestimonials.map((review) => {
                const rating = Math.max(
                  0,
                  Math.min(5, Number(review.rating) || 0)
                );

                return (
                  <article className="testimonial-row" key={review._id}>
                    <div className="review-avatar">
                      {(review.name || "C").charAt(0).toUpperCase()}
                    </div>

                    <div className="review-content">
                      <div className="review-title-row">
                        <h3>{review.name || "Customer"}</h3>

                        <span
                          className={`service-badge ${
                            review.approved ? "is-active" : "is-inactive"
                          }`}
                        >
                          {review.approved ? "Published" : "Hidden"}
                        </span>
                      </div>

                      <div
                        className="review-stars"
                        aria-label={`${rating} out of 5 stars`}
                      >
                        {"★".repeat(rating)}
                        <span>{"★".repeat(5 - rating)}</span>
                      </div>

                      <p className="review-message">{review.message}</p>

                      <time className="review-date">
                        {review.createdAt
                          ? new Date(review.createdAt).toLocaleDateString(
                              "en-IN",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              }
                            )
                          : "Date unavailable"}
                      </time>
                    </div>

                    <div className="service-actions review-actions">
                      <button
                        type="button"
                        className="secondary-button"
                        disabled={Boolean(busyId)}
                        onClick={() => toggleApproval(review)}
                      >
                        {busyId === review._id
                          ? "Please wait..."
                          : review.approved
                            ? "Hide Review"
                            : "Publish Review"}
                      </button>

                      <button
                        type="button"
                        className="danger-button"
                        disabled={Boolean(busyId)}
                        onClick={() => deleteReview(review)}
                      >
                        {busyId === review._id ? "Please wait..." : "Delete"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </AdminLayout>
  );
}
