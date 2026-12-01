
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import { FaStar } from "react-icons/fa";
import { Link } from "react-router-dom";

import "../css/Reviews.css";
import "../css/Testimonials.css";

const API_ROOT = (
  import.meta.env.VITE_API_URL || "https://automotive-api-ukza.onrender.com/api"
).replace(/\/+$/, "");

const API_URL = /\/api$/i.test(API_ROOT)
  ? API_ROOT
  : `${API_ROOT}/api`;

const PAGE_SIZE = 6;

const initialForm = {
  name: "",
  rating: 5,
  message: "",
};

const initialRatingSummary = {
  averageRating: 0,
  totalRatings: 0,
  starBreakdown: {
    5: 0,
    4: 0,
    3: 0,
    2: 0,
    1: 0,
  },
};

export default function Reviews() {
  const [reviews, setReviews] = useState([]);
  const [ratingSummary, setRatingSummary] = useState(
    initialRatingSummary
  );

  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  });

  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [retry, setRetry] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [form, setForm] = useState(initialForm);
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const paginationRef = useRef(null);
  const savedPaginationTop = useRef(null);

  // Load reviews and the overall rating summary.
  const loadReviews = useCallback(
    async (signal) => {
      try {
        const query = new URLSearchParams({
          page: String(page),
          limit: String(PAGE_SIZE),
          sort,
        });

        const response = await fetch(
          `${API_URL}/testimonials?${query.toString()}`,
          {
            headers: { Accept: "application/json" },
            cache: "no-store",
            signal,
          }
        );

        const data = await response.json().catch(() => ({}));

        if (!response.ok || data.success !== true) {
          throw new Error(data.message || "Unable to load reviews.");
        }

        if (signal.aborted) return;

        setReviews(
          Array.isArray(data.testimonials) ? data.testimonials : []
        );

        const serverPagination = data.pagination || {};

        setPagination({
          page: Number(serverPagination.page ?? page),
          limit: Number(serverPagination.limit ?? PAGE_SIZE),
          total: Number(serverPagination.total ?? data.count ?? 0),
          totalPages: Number(serverPagination.totalPages ?? 0),
          hasNextPage: Boolean(serverPagination.hasNextPage),
          hasPreviousPage: Boolean(serverPagination.hasPreviousPage),
        });

        const summary = data.ratingSummary || {};
        const breakdown = summary.starBreakdown || {};

        setRatingSummary({
          averageRating: Number(summary.averageRating) || 0,
          totalRatings: Number(summary.totalRatings) || 0,
          starBreakdown: {
            5: Number(breakdown[5]) || 0,
            4: Number(breakdown[4]) || 0,
            3: Number(breakdown[3]) || 0,
            2: Number(breakdown[2]) || 0,
            1: Number(breakdown[1]) || 0,
          },
        });

        setError("");
      } catch (err) {
        if (err.name !== "AbortError" && !signal.aborted) {
          console.error("Reviews loading failed:", err);
          setError(
            "Reviews are temporarily unavailable. Please try again."
          );
        }
      } finally {
        if (!signal.aborted) {
          setLoading(false);
        }
      }
    },
    [page, sort]
  );

  // Defer loading until after the effect body.
  useEffect(() => {
    const controller = new AbortController();

    const timeoutId = setTimeout(() => {
      if (!controller.signal.aborted) {
        loadReviews(controller.signal);
      }
    }, 0);

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [loadReviews, retry]);

  // Restore pagination position after the review list updates.
  useLayoutEffect(() => {
    if (savedPaginationTop.current === null || loading) return;

    const element = paginationRef.current;

    if (element) {
      const newTop = element.getBoundingClientRect().top;
      const difference = newTop - savedPaginationTop.current;

      if (Math.abs(difference) > 1) {
        window.scrollBy(0, difference);
      }
    }

    savedPaginationTop.current = null;
  }, [reviews, loading]);

  // Scroll to the form when the page opens with #write-review.
  useEffect(() => {
    if (window.location.hash !== "#write-review") return;

    const frame = requestAnimationFrame(() => {
      document.getElementById("write-review")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });

    return () => cancelAnimationFrame(frame);
  }, []);

  function handleSortChange(event) {
    setLoading(true);
    setError("");
    setSort(event.target.value);
    setPage(1);
  }

  function handleFormChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: name === "rating" ? Number(value) : value,
    }));

    setFormError("");
    setNotice("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (submitting) return;

    setFormError("");
    setNotice("");

    const name = form.name.trim();
    const message = form.message.trim();

    if (name.length < 2 || name.length > 100) {
      setFormError("Your name must contain 2–100 characters.");
      return;
    }

    if (
      !Number.isInteger(form.rating) ||
      form.rating < 1 ||
      form.rating > 5
    ) {
      setFormError("Please select a rating from 1 to 5.");
      return;
    }

    if (message.length < 10 || message.length > 1000) {
      setFormError("Your review must contain 10–1000 characters.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/testimonials`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name,
          rating: form.rating,
          message,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || data.success !== true) {
        throw new Error(
          data.message || "Unable to submit your review. Please try again."
        );
      }

      setForm({ ...initialForm });
      setNotice(
        data.message || "Thank you! Your review has been published."
      );

      // Refresh reviews and the overall rating summary.
      setLoading(true);
      setError("");
      setSort("newest");
      setPage(1);
      setRetry((value) => value + 1);
    } catch (err) {
      console.error("Review submission failed:", err);
      setFormError(
        err.message || "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  function goToPage(nextPage) {
    const maxPage = Math.max(pagination.totalPages, 1);

    if (
      nextPage < 1 ||
      nextPage > maxPage ||
      nextPage === page ||
      loading
    ) {
      return;
    }

    savedPaginationTop.current =
      paginationRef.current?.getBoundingClientRect().top ?? null;

    setLoading(true);
    setError("");
    setPage(nextPage);
  }

  function handleRetry() {
    setLoading(true);
    setError("");
    setRetry((value) => value + 1);
  }

  const averageRating = ratingSummary.averageRating;
  const totalRatings = ratingSummary.totalRatings;

  return (
    <main className="reviews-page">
      {/* Hero */}
      <section className="reviews-hero">
        <p className="reviews-eyebrow">CUSTOMER FEEDBACK</p>

        <h1>
          Real Reviews. <span>Real Experiences.</span>
        </h1>

        <p>
          Discover what customers say about their automotive service
          and detailing experiences.
        </p>

        <div className="reviews-summary">
          <strong>{pagination.total}</strong>
          <span>
            {pagination.total === 1
              ? " published review"
              : " published reviews"}
          </span>
        </div>

        <a className="reviews-write-button" href="#write-review">
          <span>Write a Review</span>
          <span aria-hidden="true">↓</span>
        </a>
      </section>

      {/* Overall rating summary */}
      <section
        className="overall-rating"
        aria-label="Overall customer ratings"
      >
        <div className="overall-rating-heading">
          <p className="reviews-eyebrow">CUSTOMER SATISFACTION</p>
          <h2>Overall Customer Rating</h2>
        </div>

        <div className="overall-rating-content">
          <div className="overall-rating-score">
            <div className="overall-rating-number">
              <strong>
                {totalRatings > 0 ? averageRating.toFixed(1) : "—"}
              </strong>
              <span>/ 5</span>
            </div>

            <div
              className="overall-rating-stars"
              role="img"
              aria-label={`${averageRating.toFixed(1)} out of 5 stars`}
            >
              {[1, 2, 3, 4, 5].map((star) => (
                <FaStar
                  key={star}
                  className={
                    star <= Math.round(averageRating)
                      ? "rating-star-filled"
                      : "rating-star-empty"
                  }
                  aria-hidden="true"
                />
              ))}
            </div>

            <p>Average customer rating</p>
          </div>

          <div className="overall-rating-total">
            <strong>{totalRatings}</strong>
            <span>
              {totalRatings === 1
                ? "Published review"
                : "Published reviews"}
            </span>
          </div>

          <div className="overall-rating-breakdown">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = ratingSummary.starBreakdown[star] || 0;
              const percentage = totalRatings
                ? (count / totalRatings) * 100
                : 0;

              return (
                <div className="rating-breakdown-row" key={star}>
                  <span>{star}</span>

                  <FaStar
                    className="rating-breakdown-star"
                    aria-hidden="true"
                  />

                  <div
                    className="rating-breakdown-track"
                    role="progressbar"
                    aria-label={`${star}-star reviews`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(percentage)}
                  >
                    <div
                      className="rating-breakdown-fill"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>

                  <span className="rating-breakdown-count">{count}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Published reviews */}
      <section className="reviews-content">
        <div className="reviews-toolbar">
          <div>
            <p className="reviews-eyebrow">CUSTOMER STORIES</p>
            <h2>All Reviews</h2>
          </div>

          <label className="reviews-sort">
            Sort by
            <select value={sort} onChange={handleSortChange}>
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="highest">Highest rated</option>
              <option value="lowest">Lowest rated</option>
            </select>
          </label>
        </div>

        {loading ? (
          <p className="reviews-status" role="status">
            Loading reviews...
          </p>
        ) : error ? (
          <div className="reviews-status" role="alert">
            <p>{error}</p>
            <button type="button" onClick={handleRetry}>
              Try Again
            </button>
          </div>
        ) : reviews.length === 0 ? (
          <p className="reviews-status">
            No published reviews yet. Be the first to share your experience.
          </p>
        ) : (
          <>
            <div className="reviews-grid">
              {reviews.map((review) => (
                <article className="review-card" key={review._id}>
                  <div
                    className="review-stars"
                    role="img"
                    aria-label={`${review.rating} out of 5 stars`}
                  >
                    {Array.from(
                      { length: Number(review.rating) || 0 },
                      (_, index) => (
                        <FaStar key={index} aria-hidden="true" />
                      )
                    )}
                  </div>

                  <p className="review-message">“{review.message}”</p>

                  <div className="review-author">
                    <span className="review-avatar" aria-hidden="true">
                      {review.name?.trim().charAt(0).toUpperCase() || "C"}
                    </span>

                    <div>
                      <h3>{review.name || "Customer"}</h3>
                      <time dateTime={review.createdAt}>
                        {review.createdAt
                          ? new Date(review.createdAt).toLocaleDateString()
                          : ""}
                      </time>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <nav
              ref={paginationRef}
              className="reviews-pagination"
              aria-label="Review pages"
            >
              <button
                type="button"
                disabled={!pagination.hasPreviousPage || loading}
                onClick={() => goToPage(page - 1)}
              >
                Previous
              </button>

              <span aria-live="polite">
                Page {pagination.page} of{" "}
                {Math.max(pagination.totalPages, 1)}
              </span>

              <button
                type="button"
                disabled={!pagination.hasNextPage || loading}
                onClick={() => goToPage(page + 1)}
              >
                Next
              </button>
            </nav>
          </>
        )}
      </section>

      {/* Write a review */}
      <section
        className="testimonial-form-wrapper"
        id="write-review"
        style={{ scrollMarginTop: "110px" }}
      >
        <div className="testimonial-form-heading">
          <span className="testimonials-eyebrow">
            SHARE YOUR EXPERIENCE
          </span>

          <h2>Write Your Review</h2>
          <p>Your feedback helps us deliver better service.</p>
        </div>

        <form className="testimonial-form" onSubmit={handleSubmit}>
          <label htmlFor="testimonial-name">Your name</label>
          <input
            id="testimonial-name"
            name="name"
            type="text"
            placeholder="Enter your name"
            value={form.name}
            onChange={handleFormChange}
            minLength={2}
            maxLength={100}
            autoComplete="name"
            required
            disabled={submitting}
          />

          <label htmlFor="testimonial-rating">Your rating</label>
          <select
            id="testimonial-rating"
            name="rating"
            value={form.rating}
            onChange={handleFormChange}
            required
            disabled={submitting}
          >
            <option value={5}>★★★★★ — Excellent</option>
            <option value={4}>★★★★ — Very good</option>
            <option value={3}>★★★ — Good</option>
            <option value={2}>★★ — Fair</option>
            <option value={1}>★ — Needs improvement</option>
          </select>

          <label htmlFor="testimonial-message">Your review</label>
          <textarea
            id="testimonial-message"
            name="message"
            placeholder="Tell us about your experience..."
            value={form.message}
            onChange={handleFormChange}
            minLength={10}
            maxLength={1000}
            rows={5}
            required
            disabled={submitting}
          />

          {formError && (
            <p className="testimonial-error" role="alert">
              {formError}
            </p>
          )}

          {notice && (
            <p className="testimonial-success" role="status">
              {notice}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="testimonial-submit"
          >
            {submitting ? "Submitting..." : "Submit Review"}
          </button>

          <p className="testimonials-status">
            Reviews are published automatically after submission.
          </p>
        </form>
      </section>

      <div className="reviews-back-link">
        <Link to="/">Back to Home</Link>
      </div>
    </main>
  );
}
