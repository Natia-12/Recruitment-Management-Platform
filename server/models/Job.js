const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
  {
    employer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "EmployerProfile",
      required: true,
      index: true,
    },

    title: {
      type: String,
      required: [true, "Job title is required."],
      trim: true,
      maxlength: 150,
    },

    department: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },

    employmentType: {
      type: String,
      required: true,
      enum: [
        "Full-time",
        "Part-time",
        "Contract",
        "Internship",
        "Temporary",
        "Freelance",
      ],
    },

    workplaceType: {
      type: String,
      enum: ["On-site", "Remote", "Hybrid"],
      default: "On-site",
    },

    location: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    description: {
      type: String,
      required: [true, "Job description is required."],
      trim: true,
      maxlength: 10000,
    },

    responsibilities: {
      type: [String],
      default: [],
    },

    requirements: {
      type: [String],
      default: [],
    },

    requiredSkills: {
      type: [String],
      default: [],
    },

    experienceLevel: {
      type: String,
      enum: [
        "Entry Level",
        "Junior",
        "Mid Level",
        "Senior",
        "Manager",
        "Executive",
      ],
      default: "Entry Level",
    },

    education: {
      type: String,
      trim: true,
      default: "",
    },

    salary: {
      minimum: {
        type: Number,
        min: 0,
        default: null,
      },
      maximum: {
        type: Number,
        min: 0,
        default: null,
      },
      currency: {
        type: String,
        default: "ETB",
        trim: true,
      },
      isNegotiable: {
        type: Boolean,
        default: false,
      },
    },

    vacancies: {
      type: Number,
      min: 1,
      default: 1,
    },

    applicationDeadline: {
      type: Date,
      required: true,
    },

    status: {
      type: String,
      enum: ["draft", "published", "closed"],
      default: "draft",
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Ensure salary range is valid.
jobSchema.pre("validate", function () {
  if (
    this.salary.minimum !== null &&
    this.salary.maximum !== null &&
    this.salary.minimum > this.salary.maximum
  ) {
    this.invalidate(
      "salary.maximum",
      "Maximum salary cannot be lower than minimum salary."
    );
  }
});

// Prevent duplicate indexes and improve public job searches.
jobSchema.index({
  status: 1,
  createdAt: -1,
});

jobSchema.index({
  title: "text",
  description: "text",
  requiredSkills: "text",
});

module.exports = mongoose.model("Job", jobSchema);