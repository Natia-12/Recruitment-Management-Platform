const mongoose = require("mongoose");

const User = require("../models/User");
const EmployerProfile = require("../models/EmployerProfile");
const Job = require("../models/Job");
const Application = require("../models/Application");
const ActivityLog = require("../models/ActivityLog");

const recordActivity = async (actor, action, targetType, targetId, details = "") => {
  try {
    await ActivityLog.create({
      actor,
      action,
      targetType,
      targetId,
      details,
    });
  } catch (error) {
    console.error("Admin activity log error:", error.message);
  }
};

const pagination = (query) => {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || 10, 1), 50);

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
};

// GET /api/admin/dashboard
const getDashboard = async (req, res) => {
  try {
    const [
      totalUsers,
      candidates,
      employers,
      activeUsers,
      pendingEmployers,
      verifiedEmployers,
      totalJobs,
      publishedJobs,
      closedJobs,
      totalApplications,
      recentApplications,
      recentActivity,
    ] = await Promise.all([
      User.countDocuments({ role: { $ne: "admin" } }),
      User.countDocuments({ role: "candidate" }),
      User.countDocuments({ role: "employer" }),
      User.countDocuments({ isActive: true, role: { $ne: "admin" } }),
      EmployerProfile.countDocuments({ verificationStatus: "pending" }),
      EmployerProfile.countDocuments({ verificationStatus: "verified" }),
      Job.countDocuments(),
      Job.countDocuments({ status: "published" }),
      Job.countDocuments({ status: "closed" }),
      Application.countDocuments(),
      Application.find()
        .select("status createdAt")
        .populate("candidate", "fullName")
        .populate("job", "title")
        .populate("employer", "companyName")
        .sort({ createdAt: -1 })
        .limit(6),
      ActivityLog.find()
        .populate("actor", "fullName email")
        .sort({ createdAt: -1 })
        .limit(6),
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        candidates,
        employers,
        activeUsers,
        pendingEmployers,
        verifiedEmployers,
        totalJobs,
        publishedJobs,
        closedJobs,
        totalApplications,
      },
      recentApplications,
      recentActivity,
    });
  } catch (error) {
    console.error("Admin dashboard error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve platform statistics.",
    });
  }
};

// GET /api/admin/users
const getUsers = async (req, res) => {
  try {
    const { page, limit, skip } = pagination(req.query);
    const { search, role, status } = req.query;

    const filters = {
      role: { $in: ["candidate", "employer"] },
    };

    if (role && ["candidate", "employer"].includes(role)) {
      filters.role = role;
    }

    if (status === "active") filters.isActive = true;
    if (status === "inactive") filters.isActive = false;

    if (search?.trim()) {
      const expression = new RegExp(
        search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );

      filters.$or = [
        { fullName: expression },
        { email: expression },
      ];
    }

    const [users, total] = await Promise.all([
      User.find(filters)
        .select("fullName email role phone isActive isEmailVerified createdAt")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      User.countDocuments(filters),
    ]);

    return res.status(200).json({
      success: true,
      users,
      total,
      page,
      pages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("Admin users error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve platform users.",
    });
  }
};

// PATCH /api/admin/users/:id/status
const updateUserStatus = async (req, res) => {
  try {
    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false.",
      });
    }

    if (String(req.params.id) === String(req.user._id)) {
      return res.status(400).json({
        success: false,
        message: "You cannot change your own account status.",
      });
    }

    const user = await User.findOne({
      _id: req.params.id,
      role: { $in: ["candidate", "employer"] },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Platform user not found.",
      });
    }

    user.isActive = isActive;
    await user.save();

    await recordActivity(
      req.user._id,
      isActive ? "user_activated" : "user_deactivated",
      "user",
      user._id,
      `${user.fullName} (${user.email})`
    );

    return res.status(200).json({
      success: true,
      message: `User account ${isActive ? "activated" : "deactivated"} successfully.`,
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
      },
    });
  } catch (error) {
    console.error("Admin update user error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update user account.",
    });
  }
};

// GET /api/admin/employers
const getEmployers = async (req, res) => {
  try {
    const { page, limit, skip } = pagination(req.query);
    const filters = {};

    if (
      ["pending", "verified", "rejected"].includes(
        req.query.verificationStatus
      )
    ) {
      filters.verificationStatus = req.query.verificationStatus;
    }

    const [profiles, total] = await Promise.all([
      EmployerProfile.find(filters)
        .populate("user", "fullName email isActive createdAt")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      EmployerProfile.countDocuments(filters),
    ]);

    return res.status(200).json({
      success: true,
      employers: profiles,
      total,
      page,
      pages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("Admin employers error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve employer profiles.",
    });
  }
};

// PATCH /api/admin/employers/:id/verification
const updateEmployerVerification = async (req, res) => {
  try {
    const { verificationStatus } = req.body;

    if (!["verified", "rejected"].includes(verificationStatus)) {
      return res.status(400).json({
        success: false,
        message: "Verification status must be verified or rejected.",
      });
    }

    const employer = await EmployerProfile.findById(req.params.id);

    if (!employer) {
      return res.status(404).json({
        success: false,
        message: "Employer profile not found.",
      });
    }

    employer.verificationStatus = verificationStatus;
    await employer.save();

    await recordActivity(
      req.user._id,
      `employer_${verificationStatus}`,
      "employer",
      employer._id,
      employer.companyName
    );

    return res.status(200).json({
      success: true,
      message: `Employer ${verificationStatus} successfully.`,
      employer,
    });
  } catch (error) {
    console.error("Admin employer verification error:", error);

    return res.status(
      error.name === "CastError" ? 400 : 500
    ).json({
      success: false,
      message: "Unable to update employer verification.",
    });
  }
};

// GET /api/admin/jobs
const getJobs = async (req, res) => {
  try {
    const { page, limit, skip } = pagination(req.query);
    const filters = {};

    if (["draft", "published", "closed"].includes(req.query.status)) {
      filters.status = req.query.status;
    }

    const [jobs, total] = await Promise.all([
      Job.find(filters)
        .populate({
          path: "employer",
          select: "companyName verificationStatus user",
          populate: {
            path: "user",
            select: "fullName email",
          },
        })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Job.countDocuments(filters),
    ]);

    return res.status(200).json({
      success: true,
      jobs,
      total,
      page,
      pages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("Admin jobs error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve job vacancies.",
    });
  }
};

// PATCH /api/admin/jobs/:id/close
const moderateJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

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

    await recordActivity(
      req.user._id,
      "job_closed_by_admin",
      "job",
      job._id,
      job.title
    );

    return res.status(200).json({
      success: true,
      message: "Job vacancy closed by administrator.",
      job,
    });
  } catch (error) {
    console.error("Admin job moderation error:", error);

    return res.status(
      error.name === "CastError" ? 400 : 500
    ).json({
      success: false,
      message: "Unable to moderate job vacancy.",
    });
  }
};

// GET /api/admin/applications
const getApplications = async (req, res) => {
  try {
    const { page, limit, skip } = pagination(req.query);
    const filters = {};

    const allowedStatuses = [
      "submitted",
      "under_review",
      "shortlisted",
      "interview",
      "accepted",
      "rejected",
      "withdrawn",
    ];

    if (allowedStatuses.includes(req.query.status)) {
      filters.status = req.query.status;
    }

    const [applications, total] = await Promise.all([
      Application.find(filters)
        .select("status appliedAt createdAt updatedAt")
        .populate("candidate", "fullName email")
        .populate("job", "title location employmentType")
        .populate("employer", "companyName")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Application.countDocuments(filters),
    ]);

    return res.status(200).json({
      success: true,
      applications,
      total,
      page,
      pages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("Admin applications error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve applications.",
    });
  }
};

// GET /api/admin/activity
const getActivity = async (req, res) => {
  try {
    const { page, limit, skip } = pagination(req.query);

    const [activities, total] = await Promise.all([
      ActivityLog.find()
        .populate("actor", "fullName email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      ActivityLog.countDocuments(),
    ]);

    return res.status(200).json({
      success: true,
      activities,
      total,
      page,
      pages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("Admin activity error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve admin activity.",
    });
  }
};

module.exports = {
  getDashboard,
  getUsers,
  updateUserStatus,
  getEmployers,
  updateEmployerVerification,
  getJobs,
  moderateJob,
  getApplications,
  getActivity,
};
