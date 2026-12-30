const CandidateProfile = require("../models/CandidateProfile");

const fs = require("fs/promises");
const path = require("path");
const { randomUUID } = require("crypto");
const { uploadResumeBuffer, downloadResumeBuffer, deleteResumeAsset } = require("../services/cloudinaryService");

const resumeDirectory = path.join(
  __dirname,
  "../private_uploads/resumes"
);

// Get candidate profile
const getMyProfile = async (req, res) => {
  try {
    const profile = await CandidateProfile.findOneAndUpdate(
      { user: req.user._id },
      {
        $setOnInsert: {
          user: req.user._id,
        },
      },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true,
      }
    ).populate("user", "fullName email phone");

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
  let uploadedPublicId;

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a PDF or DOCX resume.",
      });
    }

    const extension = path.extname(req.file.originalname).toLowerCase();

    const isPDF = extension === ".pdf";
    const isDOCX = extension === ".docx";

    if (!isPDF && !isDOCX) {
      return res.status(400).json({
        success: false,
        message: "Only PDF and DOCX files are supported.",
      });
    }

    const buffer = req.file.buffer;

    if (isPDF) {
      if (buffer.subarray(0, 5).toString() !== "%PDF-") {
        return res.status(400).json({
          success: false,
          message: "The uploaded file is not a valid PDF.",
        });
      }
    }

    if (isDOCX) {
      const zipHeader = buffer.subarray(0, 4).toString("hex");
      const archiveContents = buffer.toString("latin1");

      const validZip = [
        "504b0304",
        "504b0506",
        "504b0708",
      ].includes(zipHeader);

      if (
        !validZip ||
        !archiveContents.includes("[Content_Types].xml") ||
        !archiveContents.includes("word/document.xml")
      ) {
        return res.status(400).json({
          success: false,
          message: "The uploaded file is not a valid DOCX document.",
        });
      }
    }

    const existingProfile = await CandidateProfile.findOneAndUpdate(
      { user: req.user._id },
      {
        $setOnInsert: {
          user: req.user._id,
        },
      },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true,
      }
    );

    const previousResume = existingProfile.resume;

    const publicId =
      `hireconnect/candidate-resumes/${randomUUID()}${extension}`;

    const uploaded = await uploadResumeBuffer(buffer, publicId);

    uploadedPublicId = uploaded.public_id;

    existingProfile.resume = {
      originalName: path.basename(req.file.originalname),
      storedName: uploaded.public_id,
      mimeType: isPDF
        ? "application/pdf"
        : "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      size: req.file.size,
      uploadedAt: new Date(),
      cloudinaryPublicId: uploaded.public_id,
      cloudinaryAssetId: uploaded.asset_id,
      resourceType: "raw",
      deliveryType: "authenticated",
    };

    await existingProfile.save();

    uploadedPublicId = undefined;

    if (previousResume?.cloudinaryPublicId) {
      await deleteResumeAsset(previousResume.cloudinaryPublicId).catch(
        (error) =>
          console.error("Previous Cloudinary resume cleanup:", error.message)
      );
    } else if (previousResume?.storedName) {
      await fs.unlink(
        path.join(resumeDirectory, path.basename(previousResume.storedName))
      ).catch(() => {});
    }

    return res.status(200).json({
      success: true,
      message: "Resume uploaded successfully.",
      resume: existingProfile.resume,
    });
  } catch (error) {
    if (uploadedPublicId) {
      await deleteResumeAsset(uploadedPublicId).catch(() => {});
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

    const resume = profile.resume;
    const originalName = path.basename(resume.originalName || "resume.pdf");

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

    const storedName = path.basename(resume.storedName);
    const filePath = path.join(resumeDirectory, storedName);

    await fs.access(filePath);

    return res.download(filePath, originalName);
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

    const previousResume = profile.resume;

    profile.resume = undefined;
    await profile.save();

    if (previousResume.cloudinaryPublicId) {
      await deleteResumeAsset(previousResume.cloudinaryPublicId);
    } else if (previousResume.storedName) {
      const filePath = path.join(
        resumeDirectory,
        path.basename(previousResume.storedName)
      );

      await fs.unlink(filePath).catch((error) => {
        if (error.code !== "ENOENT") {
          console.error("Resume File Deletion Error:", error.message);
        }
      });
    }

    return res.status(200).json({
      success: true,
      message: "Resume deleted successfully.",
    });
  } catch (error) {
    console.error("Resume Delete Error:", error.message);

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