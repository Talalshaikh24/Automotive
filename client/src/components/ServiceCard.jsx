
import {
  FaArrowRight,
  FaWrench,
  FaCarSide,
  FaTint,
  FaCircle,
  FaCog,
  FaBatteryFull,
  FaWind,
  FaShieldAlt,
  FaStar,
  FaSprayCan,
  FaTachometerAlt,
  FaCheckCircle,
  FaCar,
  FaLightbulb,
  FaClock,
  FaPaintBrush,
  FaFan,
} from "react-icons/fa";

import "../css/ServiceCard.css";

const serviceIcons = {
  wrench: FaWrench,
  car: FaCar,
  "car-front": FaCarSide,
  droplets: FaTint,
  "disc-3": FaCircle,
  settings: FaCog,
  cog: FaCog,
  "battery-charging": FaBatteryFull,
  wind: FaWind,
  "shield-check": FaShieldAlt,
  sparkles: FaStar,
  paintbrush: FaPaintBrush,
  gauge: FaTachometerAlt,
  "circle-check": FaCheckCircle,
  "lightbulb": FaLightbulb,
  "spray-can": FaSprayCan,
  fan: FaFan,
  disc: FaCircle,
  clock: FaClock,
  shield: FaShieldAlt,
};

function ServiceCard({ service }) {
  if (!service) return null;

  const title = service.name || service.title || "Car Service";

  const description =
    service.description ||
    "Professional automotive care for your vehicle.";

  const Icon = serviceIcons[service.icon] || FaWrench;

  const hasPrice =
    service.price !== undefined &&
    service.price !== null &&
    service.price !== "";

  const price = hasPrice
    ? Number(service.price).toLocaleString("en-IN")
    : "";

  return (
    <article className="service-card">
      {service.image && (
        <div className="service-card-image">
          <img src={service.image} alt={title} loading="lazy" />
        </div>
      )}

      <div className="service-card-content">
        <div className="service-card-icon" aria-hidden="true">
          <Icon />
        </div>

        <h3>{title}</h3>

        <p>{description}</p>

        {hasPrice && (
          <p className="service-card-price">
            Price: ₹{price}
          </p>
        )}

        <a
          href={`https://wa.me/919940727967?text=${encodeURIComponent(
            `Hi, I'm interested in your ${title} service. Please share more details.`
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="service-card-link"
        >
          Enquire on WhatsApp <FaArrowRight />
        </a>
      </div>
    </article>
  );
}

export default ServiceCard;
