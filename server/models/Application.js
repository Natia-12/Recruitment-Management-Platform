const mongoose = require("mongoose");

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: [
        "submitted",
        "under_review",
        "shortlisted",
        "interview",
        "accepted",
        "rejected",
        "withdrawn",
      ],
      required: true,
    },

    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    note: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },

    changedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    candidate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    candidateProfile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CandidateProfile",
      required: true,
    },

    employer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "EmployerProfile",
      required: true,
      index: true,
    },

    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
      required: true,
      index: true,
    },

    coverLetter: {
      type: String,
      trim: true,
      maxlength: 5000,
      default: "",
    },

    resumeSnapshot: {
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

    status: {
      type: String,
      enum: [
        "submitted",
        "under_review",
        "shortlisted",
        "interview",
        "accepted",
        "rejected",
        "withdrawn",
      ],
      default: "submitted",
      index: true,
    },

    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },

    employerNotes: {
      type: String,
      trim: true,
      maxlength: 3000,
      default: "",
    },

    appliedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// A candidate can apply only once to a particular job.
applicationSchema.index(
  { candidate: 1, job: 1 },
  { unique: true }
);

// Improve employer applicant management.
applicationSchema.index({
  employer: 1,
  status: 1,
  createdAt: -1,
});

// Improve candidate application tracking.
applicationSchema.index({
  candidate: 1,
  createdAt: -1,
});

module.exports = mongoose.model(
  "Application",
  applicationSchema
);