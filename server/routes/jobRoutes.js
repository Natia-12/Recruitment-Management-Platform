const express = require("express");

const {
  createJob,
  getMyJobs,
  getMyJob,
  updateJob,
  publishJob,
  closeJob,
  deleteJob,
} = require("../controllers/jobController");

const {
  protect,
  authorize,
} = require("../middleware/authMiddleware");

const router = express.Router();

// All job-management routes require employer authentication.
router.use(protect, authorize("employer"));

// Create and retrieve vacancies.
router.post("/", createJob);
router.get("/", getMyJobs);

// Retrieve, update, and delete a specific vacancy.
router.get("/:id", getMyJob);
router.put("/:id", updateJob);
router.delete("/:id", deleteJob);

// Publish and close vacancies.
router.patch("/:id/publish", publishJob);
router.patch("/:id/close", closeJob);

module.exports = router;