
import {
  FaPhoneAlt,
  FaEnvelope,
  FaMapMarkerAlt,
  FaClock,
  FaWhatsapp,
} from "react-icons/fa";

import "../css/Contact.css";

function Contact() {
  const whatsappLink =
    "https://wa.me/919940727967?text=Hello%2C%20I%20would%20like%20to%20know%20more%20about%20your%20car%20repair%20and%20detailing%20services.";

  const mapsLink =
    "https://www.google.com/maps/search/?api=1&query=Om+Heera+Panna+Mall+Pratiksha+Nagar+Jogeshwari+West+Mumbai+400102";

  return (
    <div className="contact-page">
      {/* Hero Section */}
      <section className="contact-hero">
        <p className="contact-eyebrow">GET IN TOUCH</p>

        <h1>
          Let's Talk About <span>Your Car.</span>
        </h1>

        <p>
          Need car repair, washing, or detailing? Contact our
          team directly by phone or WhatsApp. We're happy to help.
        </p>
      </section>

      {/* Contact Details */}
      <section className="contact-section">
        <div className="contact-info">
          <p className="contact-eyebrow">CONTACT AUTOMOTIVE</p>

          <h2>We're Here to Help</h2>

          <p className="contact-description">
            Get in touch with us to discuss your vehicle's needs
            or plan your visit to our garage.
          </p>

          {/* Phone */}
          <a
            className="contact-info-card"
            href="tel:9940727967"
          >
            <span className="contact-info-icon">
              <FaPhoneAlt />
            </span>

            <span>
              <strong>Call Us</strong>
              <small>9940727967</small>
            </span>
          </a>

          {/* Email */}
          <a
            className="contact-info-card"
            href="mailto:automotivecarserviceandrepair@gmail.com"
          >
            <span className="contact-info-icon">
              <FaEnvelope />
            </span>

            <span>
              <strong>Email Us</strong>
              <small>
                automotivecarserviceandrepair@gmail.com
              </small>
            </span>
          </a>

          {/* Garage Address */}
          <a
            className="contact-info-card"
            href={mapsLink}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="contact-info-icon">
              <FaMapMarkerAlt />
            </span>

            <span>
              <strong>Visit Our Garage</strong>
              <small>
                Om Heera Panna Mall, Pratiksha Nagar,
                Jogeshwari West, Mumbai, Maharashtra 400102
              </small>
            </span>
          </a>

          {/* Working Hours */}
          <div className="contact-info-card">
            <span className="contact-info-icon">
              <FaClock />
            </span>

            <span>
              <strong>Working Hours</strong>
              <small>
                Monday – Sunday, 9:00 AM – 7:00 PM
              </small>
            </span>
          </div>
        </div>

        {/* WhatsApp Contact */}
        <div className="contact-message-card">
          <div className="contact-whatsapp-icon">
            <FaWhatsapp />
          </div>

          <p className="contact-eyebrow">QUICK CONTACT</p>

          <h2>Need Assistance?</h2>

          <p>
            Have questions about our services? Message us directly
            on WhatsApp and tell us what your car needs.
          </p>

          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="contact-whatsapp-btn"
          >
            <FaWhatsapp />
            Chat on WhatsApp
          </a>

          <p className="contact-response-note">
            Contact us during our working hours for assistance.
          </p>
        </div>
      </section>

      {/* Location Section */}
      <section className="contact-location">
        <p className="contact-eyebrow">FIND OUR LOCATION</p>

        <h2>Visit Automotive</h2>

        <p>
          Om Heera Panna Mall, Pratiksha Nagar, Jogeshwari West,
          Mumbai, Maharashtra 400102
        </p>

        <a
          href={mapsLink}
          target="_blank"
          rel="noopener noreferrer"
          className="contact-directions-btn"
        >
          <FaMapMarkerAlt />
          Get Directions
        </a>
      </section>
    </div>
  );
}

export default Contact;
