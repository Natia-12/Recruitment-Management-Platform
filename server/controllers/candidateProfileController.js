const CandidateProfile = require("../models/CandidateProfile");

const fs = require("fs/promises");
const path = require("path");
const { randomUUID } = require("crypto");

const resumeDirectory = path.join(
  __dirname,
  "../private_uploads/resumes"
);

// Get candidate profile
const getMyProfile = async (req, res) => {
  try {
    const profile = await CandidateProfile.findOne({
      user: req.user._id,
    }).populate("user", "fullName email phone");

    return res.status(200).json({
      success: true,
      profile,
    });
  } catch (error) {
    console.error("Get Candidate Profile Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve candidate profile.",
    });
  }
};

// Create or update candidate profile
const updateMyProfile = async (req, res) => {
  try {
    const allowedFields = [
      "professionalTitle",
      "summary",
      "location",
      "education",
      "experience",
      "skills",
      "portfolioUrl",
      "linkedInUrl",
      "githubUrl",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid profile fields were provided.",
      });
    }

    const profile = await CandidateProfile.findOneAndUpdate(
      { user: req.user._id },
      {
        $set: updates,
        $setOnInsert: { user: req.user._id },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    ).populate("user", "fullName email phone");

    return res.status(200).json({
      success: true,
      message: "Candidate profile saved successfully.",
      profile,
    });
  } catch (error) {
    console.error("Update Candidate Profile Error:", error.message);

    return res.status(400).json({
      success: false,
      message: "Failed to save candidate profile.",
      error: error.message,
    });
  }
};

// Upload or replace candidate resume
const uploadMyResume = async (req, res) => {
  let newFilePath;

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a PDF resume.",
      });
    }

    // Verify actual PDF content, not just the filename or MIME type.
    const pdfHeader = Buffer.from("%PDF-");
    const headerPosition = req.file.buffer
      .subarray(0, 1024)
      .indexOf(pdfHeader);

    if (headerPosition === -1) {
      return res.status(400).json({
        success: false,
        message: "The uploaded file is not a valid PDF.",
      });
    }

    await fs.mkdir(resumeDirectory, { recursive: true });

    const storedName = `${randomUUID()}.pdf`;

    newFilePath = path.join(resumeDirectory, storedName);

    await fs.writeFile(newFilePath, req.file.buffer, {
      flag: "wx",
    });

    const existingProfile = await CandidateProfile.findOne({
      user: req.user._id,
    });

    const previousResume = existingProfile?.resume?.storedName;

    const profile = await CandidateProfile.findOneAndUpdate(
      { user: req.user._id },
      {
        $set: {
          resume: {
            originalName: path.basename(req.file.originalname),
            storedName,
            mimeType: "application/pdf",
            size: req.file.size,
            uploadedAt: new Date(),
          },
        },
        $setOnInsert: {
          user: req.user._id,
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    // Remove the previous resume only after the new one is saved.
    if (previousResume) {
      const previousPath = path.join(
        resumeDirectory,
        path.basename(previousResume)
      );

      await fs.unlink(previousPath).catch(() => {});
    }

    return res.status(200).json({
      success: true,
      message: "Resume uploaded successfully.",
      resume: profile.resume,
    });
  } catch (error) {
    // Remove a newly written file if the database update fails.
    if (newFilePath) {
      await fs.unlink(newFilePath).catch(() => {});
    }

    console.error("Resume Upload Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to upload resume.",
    });
  }
};

// Download candidate resume
const downloadMyResume = async (req, res) => {
  try {
    const profile = await CandidateProfile.findOne({
      user: req.user._id,
    });

    if (!profile || !profile.resume?.storedName) {
      return res.status(404).json({
        success: false,
        message: "No resume has been uploaded.",
      });
    }

    const storedName = path.basename(profile.resume.storedName);

    const filePath = path.join(resumeDirectory, storedName);

    await fs.access(filePath);

    return res.download(
      filePath,
      path.basename(profile.resume.originalName || "resume.pdf")
    );
  } catch (error) {
    if (error.code === "ENOENT") {
      return res.status(404).json({
        success: false,
        message: "Resume file could not be found.",
      });
    }

    console.error("Resume Download Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to download resume.",
    });
  }
};

// Delete candidate resume
const deleteMyResume = async (req, res) => {
  try {
    const profile = await CandidateProfile.findOne({
      user: req.user._id,
    });

    if (!profile || !profile.resume?.storedName) {
      return res.status(404).json({
        success: false,
        message: "No resume found to delete.",
      });
    }

    const storedName = path.basename(profile.resume.storedName);

    const filePath = path.join(resumeDirectory, storedName);

    profile.resume = undefined;

    await profile.save();

    await fs.unlink(filePath).catch((error) => {
      if (error.code !== "ENOENT") {
        console.error("Resume File Deletion Error:", error.message);
      }
    });

    return res.status(200).json({
      success: true,
      message: "Resume deleted successfully.",
    });
  } catch (error) {
    console.error("Resume Deletion Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to delete resume.",
    });
  }
};

module.exports = {
  getMyProfile,
  updateMyProfile,
  uploadMyResume,
  downloadMyResume,
  deleteMyResume,
};