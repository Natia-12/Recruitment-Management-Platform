const express = require("express");

const {
  getMyEmployerProfile,
  updateMyEmployerProfile,
} = require("../controllers/employerProfileController");

const {
  protect,
  authorize,
} = require("../middleware/authMiddleware");

const router = express.Router();

// Every employer profile route requires employer authentication.
router.use(protect, authorize("employer"));

// Get and update the authenticated employer's own profile.
router.get("/me", getMyEmployerProfile);
router.put("/me", updateMyEmployerProfile);

module.exports = router;