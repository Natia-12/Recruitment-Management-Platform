const Job = require("../models/Job");
const EmployerProfile = require("../models/EmployerProfile");

// Fields employers are allowed to create and update.
const allowedFields = [
  "title",
  "department",
  "employmentType",
  "workplaceType",
  "location",
  "description",
  "responsibilities",
  "requirements",
  "requiredSkills",
  "experienceLevel",
  "education",
  "salary",
  "vacancies",
  "applicationDeadline",
];

// Get the authenticated employer's company profile.
const getEmployer = async (userId) => {
  return EmployerProfile.findOne({ user: userId });
};

// CREATE JOB
// POST /api/employers/jobs
const createJob = async (req, res) => {
  try {
    const employer = await getEmployer(req.user._id);

    if (!employer) {
      return res.status(400).json({
        success: false,
        message: "Please complete your employer profile first.",
      });
    }

    const jobData = {};

    allowedFields.forEach((field) => {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        jobData[field] = req.body[field];
      }
    });

    const job = await Job.create({
      ...jobData,
      employer: employer._id,
      status: "draft",
    });

    return res.status(201).json({
      success: true,
      message: "Job vacancy created successfully as a draft.",
      job,
    });
  } catch (error) {
    console.error("Create job error:", error);

    return res.status(400).json({
      success: false,
      message: error.name === "ValidationError"
        ? error.message
        : "Unable to create job vacancy.",
    });
  }
};

// GET ALL EMPLOYER JOBS
// GET /api/employers/jobs
const getMyJobs = async (req, res) => {
  try {
    const employer = await getEmployer(req.user._id);

    if (!employer) {
      return res.status(200).json({
        success: true,
        total: 0,
        jobs: [],
      });
    }

    const jobs = await Job.find({
      employer: employer._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      total: jobs.length,
      jobs,
    });
  } catch (error) {
    console.error("Get employer jobs error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve job vacancies.",
    });
  }
};

// GET SINGLE EMPLOYER JOB
// GET /api/employers/jobs/:id
const getMyJob = async (req, res) => {
  try {
    const employer = await getEmployer(req.user._id);

    if (!employer) {
      return res.status(404).json({
        success: false,
        message: "Employer profile not found.",
      });
    }

    const job = await Job.findOne({
      _id: req.params.id,
      employer: employer._id,
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job vacancy not found.",
      });
    }

    return res.status(200).json({
      success: true,
      job,
    });
  } catch (error) {
    console.error("Get job error:", error);

    return res.status(
      error.name === "CastError" ? 400 : 500
    ).json({
      success: false,
      message: "Unable to retrieve job vacancy.",
    });
  }
};

// UPDATE JOB
// PUT /api/employers/jobs/:id
const updateJob = async (req, res) => {
  try {
    const employer = await getEmployer(req.user._id);

    if (!employer) {
      return res.status(404).json({
        success: false,
        message: "Employer profile not found.",
      });
    }

    const job = await Job.findOne({
      _id: req.params.id,
      employer: employer._id,
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job vacancy not found.",
      });
    }

    if (job.status === "closed") {
      return res.status(400).json({
        success: false,
        message: "Closed vacancies cannot be edited.",
      });
    }

    const updates = {};

    allowedFields.forEach((field) => {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updates[field] = req.body[field];
      }
    });

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Provide at least one valid field to update.",
      });
    }

    Object.assign(job, updates);

    await job.save();

    return res.status(200).json({
      success: true,
      message: "Job vacancy updated successfully.",
      job,
    });
  } catch (error) {
    console.error("Update job error:", error);

    return res.status(
      error.name === "CastError" ? 400 : 400
    ).json({
      success: false,
      message: error.name === "ValidationError"
        ? error.message
        : "Unable to update job vacancy.",
    });
  }
};

// PUBLISH JOB
// PATCH /api/employers/jobs/:id/publish
const publishJob = async (req, res) => {
  try {
    const employer = await getEmployer(req.user._id);

    if (!employer) {
      return res.status(404).json({
        success: false,
        message: "Employer profile not found.",
      });
    }

        if (employer.verificationStatus !== "verified") {
      return res.status(403).json({
        success: false,
        message: "Your company must be verified before publishing job vacancies.",
      });
    }
const job = await Job.findOne({
      _id: req.params.id,
      employer: employer._id,
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job vacancy not found.",
      });
    }

    if (job.status === "closed") {
      return res.status(400).json({
        success: false,
        message: "Closed vacancies cannot be published again.",
      });
    }

    if (new Date(job.applicationDeadline) <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "Application deadline must be in the future.",
      });
    }

    job.status = "published";

    await job.save();

    return res.status(200).json({
      success: true,
      message: "Job vacancy published successfully.",
      job,
    });
  } catch (error) {
    console.error("Publish job error:", error);

    return res.status(
      error.name === "CastError" ? 400 : 500
    ).json({
      success: false,
      message: "Unable to publish job vacancy.",
    });
  }
};

// CLOSE JOB
// PATCH /api/employers/jobs/:id/close
const closeJob = async (req, res) => {
  try {
    const employer = await getEmployer(req.user._id);

    if (!employer) {
      return res.status(404).json({
        success: false,
        message: "Employer profile not found.",
      });
    }

    const job = await Job.findOne({
      _id: req.params.id,
      employer: employer._id,
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job vacancy not found.",
      });
    }

    if (job.status === "closed") {
      return res.status(400).json({
        success: false,
        message: "This vacancy is already closed.",
      });
    }

    job.status = "closed";

    await job.save();

    return res.status(200).json({
      success: true,
      message: "Job vacancy closed successfully.",
      job,
    });
  } catch (error) {
    console.error("Close job error:", error);

    return res.status(
      error.name === "CastError" ? 400 : 500
    ).json({
      success: false,
      message: "Unable to close job vacancy.",
    });
  }
};

// DELETE JOB
// DELETE /api/employers/jobs/:id
const deleteJob = async (req, res) => {
  try {
    const employer = await getEmployer(req.user._id);

    if (!employer) {
      return res.status(404).json({
        success: false,
        message: "Employer profile not found.",
      });
    }

    const job = await Job.findOne({
      _id: req.params.id,
      employer: employer._id,
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job vacancy not found.",
      });
    }

    await job.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Job vacancy deleted successfully.",
    });
  } catch (error) {
    console.error("Delete job error:", error);

    return res.status(
      error.name === "CastError" ? 400 : 500
    ).json({
      success: false,
      message: "Unable to delete job vacancy.",
    });
  }
};

module.exports = {
  createJob,
  getMyJobs,
  getMyJob,
  updateJob,
  publishJob,
  closeJob,
  deleteJob,
};