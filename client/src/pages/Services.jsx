import { useEffect, useState } from "react";
import ServiceCard from "../components/ServiceCard";
import "../css/Services.css";

const rawApiUrl = (
  import.meta.env.VITE_API_URL || "https://automotive-api-ukza.onrender.com/api"
).replace(/\/+$/, "");

const API_URL = rawApiUrl.endsWith("/api") ? rawApiUrl : `${rawApiUrl}/api`;

function Services() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchServices() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(`${API_URL}/services`, {
          method: "GET",
          headers: {
            Accept: "application/json",
          },
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }

        const data = await response.json();

        if (data?.success === false) {
          throw new Error("The server could not return services.");
        }

        const serviceList = Array.isArray(data)
          ? data
          : Array.isArray(data?.services)
            ? data.services
            : null;

        if (!serviceList) {
          throw new Error("The server returned an unexpected response.");
        }

        setServices(serviceList);
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Failed to fetch services:", err);
          setError(
            "Services could not be loaded. Please check your connection and try again."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchServices();

    return () => controller.abort();
  }, [retryCount]);

  function handleRetry() {
    setRetryCount((count) => count + 1);
  }

  return (
    <div className="services-page">
      <section className="services-hero">
        <p className="services-eyebrow">
          AUTOMOTIVE CARE &amp; DETAILING
        </p>

        <h1>
          Our <span>Services</span>
        </h1>

        <p>
          Explore our automotive repair, washing, and detailing services.
          Find the right care for your vehicle.
        </p>
      </section>

      <section className="services-list-section">
        <div className="services-section-heading">
          <p className="services-eyebrow">WHAT WE OFFER</p>
          <h2>Explore Our Services</h2>
        </div>

        {loading ? (
          <p className="services-message" role="status">
            Loading services...
          </p>
        ) : error ? (
          <div className="services-message services-error" role="alert">
            <p>{error}</p>
            <button type="button" onClick={handleRetry}>
              Try Again
            </button>
          </div>
        ) : services.length === 0 ? (
          <p className="services-message">
            No services are available right now.
          </p>
        ) : (
          <div className="services-grid">
            {services.map((service, index) => (
              <ServiceCard
                key={service._id || service.id || service.name || index}
                service={service}
              />
            ))}
          </div>
        )}
      </section>

      <section className="services-contact-cta">
        <div>
          <p className="services-eyebrow">NEED HELP?</p>
          <h2>Not Sure Which Service You Need?</h2>
          <p>
            Contact us to discuss your vehicle&apos;s requirements.
          </p>
        </div>

        <a
          href="https://wa.me/919940727967"
          target="_blank"
          rel="noopener noreferrer"
          className="services-contact-btn"
        >
          Contact on WhatsApp
        </a>
      </section>
    </div>
  );
}

export default Services;