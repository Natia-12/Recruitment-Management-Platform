const EmployerProfile = require("../models/EmployerProfile");

// Fields employers are allowed to create and update.
const allowedFields = [
  "companyName",
  "industry",
  "companySize",
  "location",
  "website",
  "contactEmail",
  "companyPhone",
  "description",
  "logo",
];

// GET /api/employers/profile/me
// Get the authenticated employer's company profile.
const getMyEmployerProfile = async (req, res) => {
  try {
    const profile = await EmployerProfile.findOne({
      user: req.user._id,
    });

    return res.status(200).json({
      success: true,
      profile,
    });
  } catch (error) {
    console.error("Get employer profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve employer profile.",
    });
  }
};

// PUT /api/employers/profile/me
// Create or update the authenticated employer's company profile.
const updateMyEmployerProfile = async (req, res) => {
  try {
    const updates = {};

    // Only accept explicitly permitted fields.
    allowedFields.forEach((field) => {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updates[field] = req.body[field];
      }
    });

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide at least one profile field to update.",
      });
    }

    let profile = await EmployerProfile.findOne({
      user: req.user._id,
    });

    if (!profile) {
      profile = new EmployerProfile({
        user: req.user._id,
        ...updates,
      });
    } else {
      Object.assign(profile, updates);
    }

    await profile.save();

    return res.status(200).json({
      success: true,
      message: "Employer profile saved successfully.",
      profile,
    });
  } catch (error) {
    console.error("Update employer profile error:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to save employer profile.",
    });
  }
};

module.exports = {
  getMyEmployerProfile,
  updateMyEmployerProfile,
};