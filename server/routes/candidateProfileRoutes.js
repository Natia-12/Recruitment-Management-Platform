const express = require("express");

const {
  getMyProfile,
  updateMyProfile,
  uploadMyResume,
  downloadMyResume,
  deleteMyResume,
} = require("../controllers/candidateProfileController");

const {
  protect,
  authorize,
} = require("../middleware/authMiddleware");

const uploadResume = require("../middleware/resumeUpload");

const router = express.Router();

// Require candidate authentication for every route.
router.use(protect, authorize("candidate"));

// Profile management
router.get("/me", getMyProfile);
router.put("/me", updateMyProfile);

// Resume management
router.post("/resume", uploadResume, uploadMyResume);
router.get("/resume", downloadMyResume);
router.delete("/resume", deleteMyResume);

module.exports = router;