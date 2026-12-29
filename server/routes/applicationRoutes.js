const express = require("express");

const {
  getPublicJobs,
  getPublicJobDetails,
  applyForJob,
  getMyApplications,
  withdrawApplication,
  getJobApplicants,
  updateApplicationStatus,
  downloadApplicantResume,
} = require("../controllers/applicationController");

const {
  protect,
  authorize,
} = require("../middleware/authMiddleware");

const router = express.Router();

// Public job discovery.
router.get("/jobs", getPublicJobs);
router.get("/jobs/:jobId", getPublicJobDetails);

// Candidate application routes.
router.post(
  "/jobs/:jobId/apply",
  protect,
  authorize("candidate"),
  applyForJob
);

router.get(
  "/candidate",
  protect,
  authorize("candidate"),
  getMyApplications
);

router.patch(
  "/candidate/:applicationId/withdraw",
  protect,
  authorize("candidate"),
  withdrawApplication
);

// Employer applicant management.
router.get("/employer/:applicationId/resume", protect, authorize("employer"), downloadApplicantResume);
router.get(
  "/employer/jobs/:jobId",
  protect,
  authorize("employer"),
  getJobApplicants
);

router.patch(
  "/employer/:applicationId/status",
  protect,
  authorize("employer"),
  updateApplicationStatus
);

module.exports = router;