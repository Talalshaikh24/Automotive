
import { Link } from "react-router-dom";
import "../css/About.css";

function About() {
  return (
    <div className="about-page">
      {/* Hero Section */}
      <section className="about-hero">
        <p className="about-eyebrow">ABOUT AUTOMOTIVE</p>

        <h1>
          More Than a Garage.
          <span> We Care for Your Car.</span>
        </h1>

        <p>
          Automotive Car Rep & Washing Detailings is focused on
          providing reliable automotive care, repair, washing,
          and detailing services for your vehicle.
        </p>
      </section>

      {/* About Content */}
      <section className="about-content">
        <div className="about-content-text">
          <p className="about-eyebrow">WHO WE ARE</p>

          <h2>
            Your Car's Care Is Our <span>Priority</span>
          </h2>

          <p>
            Every vehicle deserves proper care and attention.
            Our goal is to help customers maintain their cars
            through careful servicing, repair work, and cleaning.
          </p>

          <p>
            Whether you need help with a repair or want to refresh
            your car's appearance, we aim to make your experience
            straightforward and convenient.
          </p>

          <Link to="/services" className="about-btn">
            Explore Our Services
          </Link>
        </div>

        <div className="about-highlight">
          <div className="about-highlight-icon">✦</div>
          <h3>Quality-Focused Care</h3>
          <p>
            Attention to detail and a commitment to taking care
            of your vehicle.
          </p>

          <div className="about-highlight-divider"></div>

          <h3>Convenient Daily Hours</h3>
          <p>
            Visit us any day between 9:00 AM and 7:00 PM.
          </p>
        </div>
      </section>

      {/* Our Approach */}
      <section className="about-approach">
        <p className="about-eyebrow">OUR APPROACH</p>
        <h2>Simple, Careful, Reliable.</h2>

        <div className="about-approach-grid">
          <article className="about-approach-card">
            <span>01</span>
            <h3>Understand</h3>
            <p>
              We focus on understanding your vehicle's needs
              before recommending suitable services.
            </p>
          </article>

          <article className="about-approach-card">
            <span>02</span>
            <h3>Take Care</h3>
            <p>
              We aim to handle repair, washing, and detailing
              requirements with care and attention.
            </p>
          </article>

          <article className="about-approach-card">
            <span>03</span>
            <h3>Keep You Informed</h3>
            <p>
              We want customers to understand the service
              their vehicle needs.
            </p>
          </article>
        </div>
      </section>

      {/* Location */}
      <section className="about-location">
        <div>
          <p className="about-eyebrow">FIND US</p>
          <h2>Visit Our Garage</h2>
          <p>
            Om Heera Panna Mall, Pratiksha Nagar,
            Jogeshwari West, Mumbai, Maharashtra 400102
          </p>
          <p className="about-hours">
            Monday – Sunday · 9:00 AM – 7:00 PM
          </p>
        </div>

        <a
          href="https://www.google.com/maps/search/?api=1&query=Om+Heera+Panna+Mall+Pratiksha+Nagar+Jogeshwari+West+Mumbai+400102"
          target="_blank"
          rel="noopener noreferrer"
          className="about-btn"
        >
          Get Directions
        </a>
      </section>
    </div>
  );
}

export default About;
