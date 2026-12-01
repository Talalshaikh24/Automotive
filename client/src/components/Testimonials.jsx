
import { Link } from "react-router-dom";
import "../css/Testimonials.css";

export default function Testimonials() {
  return (
    <section className="testimonials-section" id="testimonials">
      <div className="testimonials-container">
        <div className="testimonials-heading">
          <span className="testimonials-eyebrow">
            CUSTOMER FEEDBACK
          </span>

          <h2>
            Trusted by Drivers.
            <span> Proven by Service.</span>
          </h2>

          <p>
            Every vehicle deserves care. Discover what our customers
            have to say about their experience with our garage.
          </p>
        </div>

        <div className="testimonials-footer">
          <Link to="/reviews" className="testimonials-read-all">
            Read All Reviews
          </Link>
        </div>
      </div>
    </section>
  );
}
