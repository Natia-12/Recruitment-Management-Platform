require("dotenv").config();

const mongoose = require("mongoose");
const fs = require("fs/promises");
const path = require("path");
const { randomUUID } = require("crypto");

const connectDB = require("../config/db");
const CandidateProfile = require("../models/CandidateProfile");
const Application = require("../models/Application");

const {
  uploadResumeBuffer,
  validateCloudinaryConfig,
} = require("../services/cloudinaryService");

const resumeDirectory = path.join(
  __dirname,
  "../private_uploads/resumes"
);

const getLocalResumePath = (storedName) => {
  if (!storedName || path.basename(storedName) !== storedName) {
    throw new Error("Invalid legacy resume filename.");
  }

  return path.join(resumeDirectory, storedName);
};

const migrateDocument = async (document, field, folder, label) => {
  const resume = document[field];

  if (!resume || !resume.storedName || resume.cloudinaryPublicId) {
    return "skipped";
  }

  let uploadedPublicId;

  try {
    const localPath = getLocalResumePath(resume.storedName);
    const buffer = await fs.readFile(localPath);

    if (
      buffer.length < 5 ||
      buffer.subarray(0, 5).toString() !== "%PDF-"
    ) {
      throw new Error("File is not a valid PDF.");
    }

    const publicId = `${folder}/${randomUUID()}.pdf`;

    const uploaded = await uploadResumeBuffer(buffer, publicId);
    uploadedPublicId = uploaded.public_id;

    resume.cloudinaryPublicId = uploaded.public_id;
    resume.cloudinaryAssetId = uploaded.asset_id;
    resume.resourceType = "raw";
    resume.deliveryType = "authenticated";
    resume.mimeType = "application/pdf";

    await document.save();

    console.log(`Migrated ${label}: ${resume.originalName || resume.storedName}`);

    return "migrated";
  } catch (error) {
    if (uploadedPublicId) {
      try {
        const { deleteResumeAsset } = require("../services/cloudinaryService");
        await deleteResumeAsset(uploadedPublicId);
      } catch (cleanupError) {
        console.error("Cloudinary cleanup failed:", cleanupError.message);
      }
    }

    console.error(`Failed ${label}:`, error.message);
    return "failed";
  }
};

const migrateResumes = async () => {
  let migrated = 0;
  let skipped = 0;
  let failed = 0;

  try {
    validateCloudinaryConfig();
    await connectDB();

    console.log("\nStarting candidate resume migration...");

    const candidates = await CandidateProfile.find({
      "resume.storedName": { $exists: true, $ne: null },
      "resume.cloudinaryPublicId": { $exists: false },
    });

    for (const candidate of candidates) {
      const result = await migrateDocument(
        candidate,
        "resume",
        "hireconnect/candidate-resumes",
        "candidate resume"
      );

      if (result === "migrated") migrated++;
      if (result === "skipped") skipped++;
      if (result === "failed") failed++;
    }

    console.log("\nStarting application snapshot migration...");

    const applications = await Application.find({
      "resumeSnapshot.storedName": { $exists: true, $ne: null },
      "resumeSnapshot.cloudinaryPublicId": { $exists: false },
    });

    for (const application of applications) {
      const result = await migrateDocument(
        application,
        "resumeSnapshot",
        "hireconnect/application-snapshots",
        "application snapshot"
      );

      if (result === "migrated") migrated++;
      if (result === "skipped") skipped++;
      if (result === "failed") failed++;
    }

    console.log("\n===== MIGRATION SUMMARY =====");
    console.log(`Migrated: ${migrated}`);
    console.log(`Skipped: ${skipped}`);
    console.log(`Failed: ${failed}`);
    console.log("Original local files were preserved.");
  } catch (error) {
    console.error("\nMigration stopped:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

migrateResumes();
