
import express from "express";

const router = express.Router();

const contactDetails = {
  name: "Automotive Car Rep & Washing Detailings",
  phone: "9940727967",
  email: "automotivecarserviceandrepair@gmail.com",
  whatsapp: "https://wa.me/919940727967",
  address:
    "Om Heera Panna Mall, Pratiksha Nagar, Jogeshwari West, Mumbai, Maharashtra 400102",
  workingHours: {
    days: "Monday – Sunday",
    opens: "9:00 AM",
    closes: "7:00 PM",
  },
  mapsLink:
    "https://www.google.com/maps/search/?api=1&query=Om+Heera+Panna+Mall+Pratiksha+Nagar+Jogeshwari+West+Mumbai+400102",
};

router.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    contact: contactDetails,
  });
});

export default router;
