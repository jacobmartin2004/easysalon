const express = require("express");

const {
  addCustomerToQueue,
  getCurrentQueue,
  startService,
  completeService,
  addWalkInsToQueue,
  removeLatestWaitingCustomer,
  getQueueActivityHistory,
} = require("../controllers/queueController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/bulk", protect, addWalkInsToQueue);
router.get("/activity/history", protect, getQueueActivityHistory);
router.delete("/waiting/latest", protect, removeLatestWaitingCustomer);
router.post("/", protect, addCustomerToQueue);
router.get("/:salonId", getCurrentQueue);
router.patch("/:queueId/start", protect, startService);
router.patch("/:queueId/complete", protect, completeService);

module.exports = router;
