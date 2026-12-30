const mongoose = require("mongoose");

const educationSchema = new mongoose.Schema(
  {
    institution: {
      type: String,
      trim: true,
      required: true,
    },
    qualification: {
      type: String,
      trim: true,
      required: true,
    },
    fieldOfStudy: {
      type: String,
      trim: true,
    },
    startDate: Date,
    endDate: Date,
    currentlyStudying: {
      type: Boolean,
      default: false,
    },
    description: {
      type: String,
      trim: true,
    },
  },
  { _id: true }
);

const experienceSchema = new mongoose.Schema(
  {
    company: {
      type: String,
      trim: true,
      required: true,
    },
    position: {
      type: String,
      trim: true,
      required: true,
    },
    location: {
      type: String,
      trim: true,
    },
    startDate: Date,
    endDate: Date,
    currentlyWorking: {
      type: Boolean,
      default: false,
    },
    description: {
      type: String,
      trim: true,
    },
  },
  { _id: true }
);

const resumeSchema = new mongoose.Schema(
  {
    originalName: String,
    storedName: String,
    mimeType: String,
    size: Number,
    uploadedAt: Date,
    cloudinaryPublicId: String,
    cloudinaryAssetId: String,
    resourceType: String,
    deliveryType: String,
  },
  { _id: false }
);

const candidateProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    professionalTitle: {
      type: String,
      trim: true,
      maxlength: 120,
    },

    summary: {
      type: String,
      trim: true,
      maxlength: 2000,
    },

    location: {
      type: String,
      trim: true,
      maxlength: 150,
    },

    education: [educationSchema],

    experience: [experienceSchema],

    skills: {
      type: [String],
      default: [],
    },

    portfolioUrl: {
      type: String,
      trim: true,
    },

    linkedInUrl: {
      type: String,
      trim: true,
    },

    githubUrl: {
      type: String,
      trim: true,
    },

    resume: resumeSchema,
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "CandidateProfile",
  candidateProfileSchema
);