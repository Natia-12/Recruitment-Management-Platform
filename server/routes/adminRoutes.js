const express = require("express");

const {
  getDashboard,
  getUsers,
  updateUserStatus,
  getEmployers,
  updateEmployerVerification,
  getJobs,
  moderateJob,
  getApplications,
  getActivity,
} = require("../controllers/adminController");

const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect, authorize("admin"));

router.get("/dashboard", getDashboard);

router.get("/users", getUsers);
router.patch("/users/:id/status", updateUserStatus);

router.get("/employers", getEmployers);
router.patch("/employers/:id/verification", updateEmployerVerification);

router.get("/jobs", getJobs);
router.patch("/jobs/:id/close", moderateJob);

router.get("/applications", getApplications);
router.get("/activity", getActivity);

module.exports = router;
