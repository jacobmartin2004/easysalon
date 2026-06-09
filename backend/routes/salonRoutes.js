const express = require("express");

const {
  createSalon,
  updateSalon,
  getSalonDetails,
  getPublicSalonDetails,
  searchSalons,
} = require("../controllers/salonController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/search", searchSalons);
router.post("/", protect, createSalon);
router.get("/me", protect, getSalonDetails);
router.put("/me", protect, updateSalon);
router.get("/:salonId", getPublicSalonDetails);

module.exports = router;
