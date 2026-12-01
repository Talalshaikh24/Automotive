
import { lazy, Suspense } from "react";
import { Link } from "react-router-dom";
import ServiceCard from "../components/ServiceCard";
import Testimonials from "../components/Testimonials";
import "../css/Home.css";

const CarScene = lazy(() => import("../components/CarScene"));

const featuredServices = [
  {
    name: "Car Repair",
    description:
      "Professional repair services to help keep your vehicle running smoothly.",
  },
  {
    name: "Car Washing",
    description:
      "Give your car a clean, fresh look with careful exterior washing.",
  },
  {
    name: "Car Detailing",
    description:
      "Detailed care to improve your car's appearance inside and out.",
  },
];

function Home() {
  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="home-hero">
        <div className="home-hero-content">
          <p className="home-eyebrow">
            AUTOMOTIVE CARE • REPAIR • DETAILING
          </p>

          <h1>
            Your Car Deserves
            <span> Expert Care.</span>
          </h1>

          <p className="home-hero-description">
            Quality car repair, washing, and detailing services
            designed to keep your vehicle looking great and
            performing at its best.
          </p>

          <div className="home-hero-buttons">
            <Link to="/services" className="home-btn home-btn-primary">
              Explore Services
            </Link>

            <a
              href="https://wa.me/919940727967"
              target="_blank"
              rel="noopener noreferrer"
              className="home-btn home-btn-secondary"
            >
              Contact on WhatsApp
            </a>
          </div>

          <div className="home-hero-note">
            <span className="home-note-dot"></span>
            Open daily · 9:00 AM – 7:00 PM
          </div>
        </div>

        <div className="home-hero-visual">
          <Suspense fallback={<div className="car-scene-loading" />}>
            <CarScene />
          </Suspense>
        </div>
      </section>

      {/* Introduction */}
      <section className="home-intro">
        <p className="home-eyebrow">WELCOME TO AUTOMOTIVE</p>
        <h2>
          Complete Care for <span>Your Vehicle</span>
        </h2>
        <p>
          From everyday maintenance to professional cleaning,
          we focus on careful workmanship and dependable service
          for your vehicle.
        </p>
      </section>

      {/* Featured Services */}
      <section className="home-services">
        <div className="home-section-heading">
          <div>
            <p className="home-eyebrow">WHAT WE DO</p>
            <h2>Our Featured Services</h2>
          </div>

          <Link to="/services" className="home-view-all">
            View All Services →
          </Link>
        </div>

        <div className="home-services-grid">
          {featuredServices.map((service) => (
            <ServiceCard key={service.name} service={service} />
          ))}
        </div>
      </section>

      {/* Customer Testimonials */}
      <Testimonials />

      {/* Contact CTA */}
      <section className="home-cta">
        <div>
          <p className="home-eyebrow">LET'S TAKE CARE OF YOUR CAR</p>
          <h2>Ready to Give Your Car Some Care?</h2>
          <p>
            Get in touch with us to discuss your car repair,
            washing, or detailing requirements.
          </p>
        </div>

        <Link to="/contact" className="home-btn home-btn-primary">
          Contact Us
        </Link>
      </section>
    </div>
  );
}

export default Home;
