
import { Link } from "react-router-dom";
import {
  FaTools,
  FaCar,
  FaClock,
  FaComments,
  FaCheckCircle,
  FaShieldAlt,
} from "react-icons/fa";
import "../css/WhyUs.css";

const reasons = [
  {
    icon: FaTools,
    title: "Complete Car Care",
    description:
      "Explore repair, washing, and detailing services for your vehicle in one place.",
  },
  {
    icon: FaCar,
    title: "Vehicle-Focused Service",
    description:
      "Choose services based on your car's maintenance, cleaning, and care requirements.",
  },
  {
    icon: FaClock,
    title: "Daily Availability",
    description:
      "Our listed working hours are Monday to Sunday, from 9:00 AM to 7:00 PM.",
  },
  {
    icon: FaComments,
    title: "Easy Communication",
    description:
      "Contact us directly to discuss your vehicle's needs and ask questions about services.",
  },
  {
    icon: FaCheckCircle,
    title: "Attention to Detail",
    description:
      "We aim to approach vehicle repair, washing, and detailing with care and attention.",
  },
  {
    icon: FaShieldAlt,
    title: "Care That Matters",
    description:
      "Our goal is to help you make informed choices about maintaining your vehicle.",
  },
];

function WhyUs() {
  return (
    <div className="whyus-page">
      {/* Hero */}
      <section className="whyus-hero">
        <p className="whyus-eyebrow">THE AUTOMOTIVE DIFFERENCE</p>

        <h1>
          Why Choose <span>Us?</span>
        </h1>

        <p>
          Your vehicle deserves attention and care. Explore our services
          and find the automotive support that suits your needs.
        </p>
      </section>

      {/* Reasons */}
      <section className="whyus-reasons">
        <div className="whyus-heading">
          <p className="whyus-eyebrow">WHY AUTOMOTIVE</p>
          <h2>Care for Your Car, Made Simple</h2>
        </div>

        <div className="whyus-grid">
          {reasons.map((reason) => {
            const Icon = reason.icon;

            return (
              <article className="whyus-card" key={reason.title}>
                <div className="whyus-icon">
                  <Icon />
                </div>

                <h3>{reason.title}</h3>
                <p>{reason.description}</p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Working Hours */}
      <section className="whyus-hours">
        <div>
          <p className="whyus-eyebrow">PLAN YOUR VISIT</p>
          <h2>We're Here Every Day</h2>
          <p>
            Visit our garage during our listed working hours or
            contact us before coming in.
          </p>
          <p className="whyus-hours-time">
            Monday – Sunday · 9:00 AM – 7:00 PM
          </p>
        </div>

        <div className="whyus-actions">
          <Link to="/services" className="whyus-btn whyus-btn-primary">
            Explore Services
          </Link>

          <a
            href="https://wa.me/919940727967"
            target="_blank"
            rel="noopener noreferrer"
            className="whyus-btn whyus-btn-secondary"
          >
            Chat on WhatsApp
          </a>
        </div>
      </section>
    </div>
  );
}

export default WhyUs;
