const cloudinary = require("cloudinary").v2;
const { Readable } = require("stream");
const path = require("path");

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

const validateCloudinaryConfig = () => {
  const required = [
    "CLOUDINARY_CLOUD_NAME",
    "CLOUDINARY_API_KEY",
    "CLOUDINARY_API_SECRET",
  ];

  const missing = required.filter((key) => !process.env[key]);

  if (missing.length) {
    throw new Error(
      `Missing Cloudinary environment variables: ${missing.join(", ")}`
    );
  }
};

const uploadResumeBuffer = (buffer, publicId) => {
  validateCloudinaryConfig();

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        resource_type: "raw",
        type: "authenticated",
        public_id: publicId,
        overwrite: false,
      },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }

        resolve(result);
      }
    );

    Readable.from([buffer]).pipe(uploadStream);
  });
};

const createResumeDownloadUrl = (publicId, format) => {
  validateCloudinaryConfig();

  const extension =
    format || path.extname(publicId).replace(".", "") || "pdf";

  return cloudinary.utils.private_download_url(publicId, extension, {
    resource_type: "raw",
    type: "authenticated",
    expires_at: Math.floor(Date.now() / 1000) + 300,
    attachment: true,
  });
};

const downloadResumeBuffer = async (publicId, format) => {
  const url = createResumeDownloadUrl(publicId, format);
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(
      "Unable to retrieve the private resume from Cloudinary."
    );
  }

  return Buffer.from(await response.arrayBuffer());
};

const deleteResumeAsset = async (publicId) => {
  if (!publicId) return;

  validateCloudinaryConfig();

  return cloudinary.uploader.destroy(publicId, {
    resource_type: "raw",
    type: "authenticated",
    invalidate: true,
  });
};

module.exports = {
  validateCloudinaryConfig,
  uploadResumeBuffer,
  createResumeDownloadUrl,
  downloadResumeBuffer,
  deleteResumeAsset,
};