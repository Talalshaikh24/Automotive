
import { Link } from "react-router-dom";
import { FaWhatsapp, FaPhoneAlt, FaEnvelope, FaMapMarkerAlt } from "react-icons/fa";
import "../css/Footer.css";

function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-container">
        {/* Garage information */}
        <div className="footer-brand">
          <Link to="/" className="footer-logo">
            AUTOMOTIVE <span>CAR CARE</span>
          </Link>

          <p className="footer-description">
            Professional car repair, servicing and washing detailings.
            We care for your car with quality service and attention to detail.
          </p>

          <p className="footer-hours">
            <span className="footer-status-dot"></span>
            Open daily: 9:00 AM – 7:00 PM
          </p>
        </div>

        {/* Quick links */}
        <div className="footer-column">
          <h3>Quick Links</h3>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/about">About Us</Link></li>
            <li><Link to="/services">Our Services</Link></li>
            <li><Link to="/why-us">Why Choose Us</Link></li>
            <li><Link to="/contact">Contact</Link></li>
          </ul>
        </div>

        {/* Contact details */}
        <div className="footer-column footer-contact">
          <h3>Get In Touch</h3>

          <a href="tel:9940727967">
            <FaPhoneAlt />
            <span>9940727967</span>
          </a>

          <a href="mailto:automotivecarserviceandrepair@gmail.com">
            <FaEnvelope />
            <span>Send us an email</span>
          </a>

          <a
            href="https://wa.me/919940727967"
            target="_blank"
            rel="noopener noreferrer"
          >
            <FaWhatsapp />
            <span>Chat on WhatsApp</span>
          </a>

          <a
            href="https://www.google.com/maps/search/?api=1&query=Om+Heera+Panna+Mall+Pratiksha+Nagar+Jogeshwari+West+Mumbai+400102"
            target="_blank"
            rel="noopener noreferrer"
          >
            <FaMapMarkerAlt />
            <span>
              Om Heera Panna Mall, Pratiksha Nagar,
              Jogeshwari West, Mumbai – 400102
            </span>
          </a>
        </div>
      </div>

      <div className="footer-bottom">
        <p>
          © {currentYear} Automotive Car Rep & Washing Detailings.
          All rights reserved.
        </p>

        <p className="footer-tagline">
          Built with care for your car.
        </p>
      </div>
    </footer>
  );
}

export default Footer;
