const express = require("express");

const {
  addService,
  updateService,
  deleteService,
  listServices,
  listPublicServices,
} = require("../controllers/serviceController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/salon/:salonId", listPublicServices);

router.use(protect);

router.post("/", addService);
router.get("/", listServices);
router.put("/:serviceId", updateService);
router.delete("/:serviceId", deleteService);

module.exports = router;
