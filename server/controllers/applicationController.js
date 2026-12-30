const Application = require("../models/Application");
const Notification = require("../models/Notification");
const Job = require("../models/Job");
const CandidateProfile = require("../models/CandidateProfile");
const EmployerProfile = require("../models/EmployerProfile");
const fs = require("fs/promises");
const path = require("path");
const { randomUUID } = require("crypto");
const { uploadResumeBuffer, downloadResumeBuffer, deleteResumeAsset } = require("../services/cloudinaryService");
const resumeDirectory = path.join(__dirname, "../private_uploads/resumes");

// Public job discovery.
// GET /api/applications/jobs
const getPublicJobs = async (req, res) => {
  try {
    const {
      search,
      location,
      employmentType,
      experienceLevel,
      workplaceType,
      page = 1,
      limit = 10,
    } = req.query;

    const filters = {
      status: "published",
      applicationDeadline: { $gt: new Date() },
    };

    if (search) {
      filters.$text = { $search: search.trim() };
    }

    if (location) {
      filters.location = {
        $regex: location.trim(),
        $options: "i",
      };
    }

    if (employmentType) {
      filters.employmentType = employmentType;
    }

    if (experienceLevel) {
      filters.experienceLevel = experienceLevel;
    }

    if (workplaceType) {
      filters.workplaceType = workplaceType;
    }

    const currentPage = Math.max(Number(page) || 1, 1);
    const pageSize = Math.min(Math.max(Number(limit) || 10, 1), 50);

    const total = await Job.countDocuments(filters);

    const jobs = await Job.find(filters)
      .populate("employer", "companyName industry location logo")
      .sort({ createdAt: -1 })
      .skip((currentPage - 1) * pageSize)
      .limit(pageSize);

    return res.status(200).json({
      success: true,
      total,
      page: currentPage,
      pages: Math.ceil(total / pageSize),
      jobs,
    });
  } catch (error) {
    console.error("Public jobs error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve available jobs.",
    });
  }
};

// Public job details.
// GET /api/applications/jobs/:jobId
const getPublicJobDetails = async (req, res) => {
  try {
    const job = await Job.findOne({
      _id: req.params.jobId,
      status: "published",
      applicationDeadline: { $gt: new Date() },
    }).populate(
      "employer",
      "companyName industry companySize location website logo description"
    );

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job vacancy not found or no longer accepting applications.",
      });
    }

    return res.status(200).json({
      success: true,
      job,
    });
  } catch (error) {
    console.error("Public job details error:", error);

    return res.status(
      error.name === "CastError" ? 400 : 500
    ).json({
      success: false,
      message: "Unable to retrieve job details.",
    });
  }
};

// Candidate applies for a vacancy.
// POST /api/applications/jobs/:jobId/apply
const applyForJob = async (req, res) => {
  let copiedResumePublicId;

  try {
    const candidateProfile = await CandidateProfile.findOne({
      user: req.user._id,
    });

    if (!candidateProfile) {
      return res.status(400).json({
        success: false,
        message: "Please complete your candidate profile before applying.",
      });
    }

    const job = await Job.findOne({
      _id: req.params.jobId,
      status: "published",
      applicationDeadline: { $gt: new Date() },
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "This vacancy is unavailable or its deadline has passed.",
      });
    }

    const employerProfile = await EmployerProfile.findById(job.employer)
      .select("verificationStatus");

    if (!employerProfile || employerProfile.verificationStatus !== "verified") {
      return res.status(403).json({
        success: false,
        message: "This employer is not currently verified.",
      });
    }

    const existingApplication = await Application.findOne({
      candidate: req.user._id,
      job: job._id,
    });

    if (existingApplication) {
      return res.status(409).json({
        success: false,
        message: "You have already applied for this vacancy.",
      });
    }

    const coverLetter =
      typeof req.body.coverLetter === "string"
        ? req.body.coverLetter.trim()
        : "";

    if (coverLetter.length > 5000) {
      return res.status(400).json({
        success: false,
        message: "Cover letter cannot exceed 5000 characters.",
      });
    }

    let resumeSnapshot;

    if (candidateProfile.resume?.storedName) {
      const candidateResume = candidateProfile.resume;
      let originalBuffer;

      if (candidateResume.cloudinaryPublicId) {
        originalBuffer = await downloadResumeBuffer(
          candidateResume.cloudinaryPublicId
        );
      } else {
        const safeOriginalName = path.basename(candidateResume.storedName);

        if (safeOriginalName !== candidateResume.storedName) {
          return res.status(400).json({
            success: false,
            message: "Invalid candidate resume reference.",
          });
        }

        originalBuffer = await fs.readFile(
          path.join(resumeDirectory, safeOriginalName)
        );
      }

      const resumeExtension =
        path.extname(candidateResume.originalName || "resume.pdf").toLowerCase();

      const safeExtension = [".pdf", ".docx"].includes(resumeExtension)
        ? resumeExtension
        : ".pdf";

      copiedResumePublicId =
        `hireconnect/application-snapshots/application-${randomUUID()}${safeExtension}`;

      const uploadedSnapshot = await uploadResumeBuffer(
        originalBuffer,
        copiedResumePublicId
      );

      copiedResumePublicId = uploadedSnapshot.public_id;

      resumeSnapshot = {
        originalName: candidateResume.originalName,
        storedName: uploadedSnapshot.public_id,
        mimeType: candidateResume.mimeType || "application/pdf",
        size: candidateResume.size,
        uploadedAt: candidateResume.uploadedAt,
        cloudinaryPublicId: uploadedSnapshot.public_id,
        cloudinaryAssetId: uploadedSnapshot.asset_id,
        resourceType: "raw",
        deliveryType: "authenticated",
      };
    }

    const application = await Application.create({
      candidate: req.user._id,
      candidateProfile: candidateProfile._id,
      employer: job.employer,
      job: job._id,
      coverLetter,
      resumeSnapshot,
      status: "submitted",
      statusHistory: [
        {
          status: "submitted",
          changedBy: req.user._id,
          note: "Application submitted.",
        },
      ],
    });

    copiedResumePublicId = undefined;

    try {
      const employer = await EmployerProfile.findById(job.employer)
        .select("user");

      if (employer?.user) {
        await Notification.create({
          recipient: employer.user,
          type: "application_submitted",
          title: "New job application",
          message: `A candidate has applied for ${job.title}.`,
          link: `/employer/jobs/${job._id}/applicants`,
          relatedApplication: application._id,
        });
      }
    } catch (notificationError) {
      console.error("Application notification error:", notificationError);
    }

    return res.status(201).json({
      success: true,
      message: "Your job application was submitted successfully.",
      application,
    });
  } catch (error) {
    if (copiedResumePublicId) {
      await deleteResumeAsset(copiedResumePublicId).catch(
        (cleanupError) => console.error("Resume cleanup error:", cleanupError.message)
      );
    }

    console.error("Apply for job error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already applied for this vacancy.",
      });
    }

    if (error.code === "ENOENT") {
      return res.status(400).json({
        success: false,
        message: "Your saved CV could not be found. Please upload it again.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to submit your application.",
    });
  }
};

// Candidate application history.
// GET /api/applications/candidate
const getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({
      candidate: req.user._id,
    })
      .populate({
        path: "job",
        select: "title department location employmentType workplaceType salary status applicationDeadline",
      })
      .populate({
        path: "employer",
        select: "companyName logo location",
      })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      total: applications.length,
      applications,
    });
  } catch (error) {
    console.error("Candidate applications error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve your applications.",
    });
  }
};

// Candidate withdraws an application.
// PATCH /api/applications/candidate/:applicationId/withdraw
const withdrawApplication = async (req, res) => {
  try {
    const application = await Application.findOne({
      _id: req.params.applicationId,
      candidate: req.user._id,
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found.",
      });
    }

    if (
      ["accepted", "rejected", "withdrawn"].includes(application.status)
    ) {
      return res.status(400).json({
        success: false,
        message: "This application can no longer be withdrawn.",
      });
    }

    application.status = "withdrawn";

    application.statusHistory.push({
      status: "withdrawn",
      changedBy: req.user._id,
      note: "Application withdrawn by candidate.",
    });

    await application.save();

    return res.status(200).json({
      success: true,
      message: "Application withdrawn successfully.",
      application,
    });
  } catch (error) {
    console.error("Withdraw application error:", error);

    return res.status(
      error.name === "CastError" ? 400 : 500
    ).json({
      success: false,
      message: "Unable to withdraw application.",
    });
  }
};

// Employer retrieves applicants for their vacancy.
// GET /api/applications/employer/jobs/:jobId
const getJobApplicants = async (req, res) => {
  try {
    const employer = await EmployerProfile.findOne({
      user: req.user._id,
    });

    if (!employer) {
      return res.status(404).json({
        success: false,
        message: "Employer profile not found.",
      });
    }

    const job = await Job.findOne({
      _id: req.params.jobId,
      employer: employer._id,
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job vacancy not found.",
      });
    }

    const applications = await Application.find({
      job: job._id,
      employer: employer._id,
    })
      .populate({
        path: "candidate",
        select: "fullName email phone",
      })
      .populate({
        path: "candidateProfile",
        select: "professionalTitle summary location education experience skills portfolioUrl linkedInUrl githubUrl",
      })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      job: {
        _id: job._id,
        title: job.title,
      },
      total: applications.length,
      applications,
    });
  } catch (error) {
    console.error("Get job applicants error:", error);

    return res.status(
      error.name === "CastError" ? 400 : 500
    ).json({
      success: false,
      message: "Unable to retrieve job applicants.",
    });
  }
};

// Employer updates an application status.
// PATCH /api/applications/employer/:applicationId/status
const updateApplicationStatus = async (req, res) => {
  try {
    const employer = await EmployerProfile.findOne({
      user: req.user._id,
    });

    if (!employer) {
      return res.status(404).json({
        success: false,
        message: "Employer profile not found.",
      });
    }

    const { status, note } = req.body;

    const allowedStatuses = [
      "under_review",
      "shortlisted",
      "interview",
      "accepted",
      "rejected",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application status.",
      });
    }

    if (note !== undefined && typeof note !== "string") {
      return res.status(400).json({
        success: false,
        message: "Application note must be text.",
      });
    }

    if (typeof note === "string" && note.length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Application note cannot exceed 1000 characters.",
      });
    }

    const application = await Application.findOne({
      _id: req.params.applicationId,
      employer: employer._id,
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found.",
      });
    }

    if (
      ["accepted", "rejected", "withdrawn"].includes(application.status)
    ) {
      return res.status(400).json({
        success: false,
        message: "This application is already in a final state.",
      });
    }

    application.status = status;

    application.statusHistory.push({
      status,
      changedBy: req.user._id,
      note: note?.trim() || "",
    });

    if (note !== undefined) {
      application.employerNotes = note.trim();
    }

    await application.save();

    // Notify candidate about the application status change.
    try {
      const job = await Job.findById(application.job).select("title");
      const statusLabel = status.replace(/_/g, " ");

      await Notification.create({
        recipient: application.candidate,
        type: "application_status",
        title: "Application status updated",
        message: `Your application for ${job?.title || "a job vacancy"} is now ${statusLabel}.`,
        link: "/candidate/applications",
        relatedApplication: application._id,
      });
    } catch (notificationError) {
      console.error("Status notification error:", notificationError);
    }

    return res.status(200).json({
      success: true,
      message: "Application status updated successfully.",
      application,
    });
  } catch (error) {
    console.error("Update application status error:", error);

    return res.status(
      error.name === "CastError" ? 400 : 500
    ).json({
      success: false,
      message: "Unable to update application status.",
    });
  }
};


// Employer downloads a CV belonging to an application for their vacancy.
// GET /api/applications/employer/:applicationId/resume
const downloadApplicantResume = async (req, res) => {
  try {
    const employer = await EmployerProfile.findOne({
      user: req.user._id,
    });

    if (!employer) {
      return res.status(404).json({
        success: false,
        message: "Employer profile not found.",
      });
    }

    const application = await Application.findOne({
      _id: req.params.applicationId,
      employer: employer._id,
    }).select("resumeSnapshot");

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found.",
      });
    }

    const resume = application.resumeSnapshot;

    if (!resume?.storedName) {
      return res.status(404).json({
        success: false,
        message: "This candidate has not attached a CV.",
      });
    }

    const originalName = path.basename(
      resume.originalName || "candidate-resume.pdf"
    );

    if (resume.cloudinaryPublicId) {
      const extension = path.extname(originalName).toLowerCase();

      const buffer = await downloadResumeBuffer(
        resume.cloudinaryPublicId,
        extension.replace(".", "")
      );

      res.setHeader(
        "Content-Type",
        resume.mimeType || "application/pdf"
      );
      res.attachment(originalName);

      return res.send(buffer);
    }

    const safeStoredName = path.basename(resume.storedName);

    if (safeStoredName !== resume.storedName) {
      return res.status(400).json({
        success: false,
        message: "Invalid resume reference.",
      });
    }

    const filePath = path.join(resumeDirectory, safeStoredName);

    await fs.access(filePath);

    return res.download(filePath, originalName);
  } catch (error) {
    if (error.code === "ENOENT") {
      return res.status(404).json({
        success: false,
        message: "Resume file could not be found.",
      });
    }

    console.error("Employer Resume Download Error:", error.message);

    return res.status(
      error.name === "CastError" ? 400 : 500
    ).json({
      success: false,
      message: "Unable to download candidate resume.",
    });
  }
};
module.exports = {
  getPublicJobs,
  getPublicJobDetails,
  applyForJob,
  getMyApplications,
  withdrawApplication,
  getJobApplicants,
  updateApplicationStatus,
  downloadApplicantResume,
};