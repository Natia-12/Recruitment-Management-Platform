const mongoose = require("mongoose");

const employerProfileSchema = new mongoose.Schema(
  {
    // Link the company profile to its authenticated employer account.
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    companyName: {
      type: String,
      required: [true, "Company name is required."],
      trim: true,
      minlength: 2,
      maxlength: 150,
    },

    industry: {
      type: String,
      required: [true, "Industry is required."],
      trim: true,
      maxlength: 100,
    },

    companySize: {
      type: String,
      enum: [
        "1-10",
        "11-50",
        "51-200",
        "201-500",
        "501-1000",
        "1000+",
      ],
      default: "1-10",
    },

    location: {
      type: String,
      required: [true, "Company location is required."],
      trim: true,
      maxlength: 150,
    },

    website: {
      type: String,
      trim: true,
      default: "",
    },

    contactEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
    },

    companyPhone: {
      type: String,
      trim: true,
      default: "",
    },

    description: {
      type: String,
      trim: true,
      maxlength: 3000,
      default: "",
    },

    logo: {
      type: String,
      default: "",
    },

    verificationStatus: {
      type: String,
      enum: ["pending", "verified", "rejected"],
      default: "pending",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "EmployerProfile",
  employerProfileSchema
);