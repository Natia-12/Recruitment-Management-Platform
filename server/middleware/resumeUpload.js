const multer = require("multer");

const allowedTypes = {
  ".pdf": ["application/pdf"],
  ".docx": [
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/zip",
    "application/octet-stream",
  ],
};

const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },

  fileFilter: (req, file, callback) => {
    const extension = require("path")
      .extname(file.originalname)
      .toLowerCase();

    const acceptedMimes = allowedTypes[extension];

    if (!acceptedMimes || !acceptedMimes.includes(file.mimetype)) {
      return callback(
        new Error("Only PDF and DOCX resume files are allowed.")
      );
    }

    callback(null, true);
  },
});

const uploadResume = (req, res, next) => {
  upload.single("resume")(req, res, (error) => {
    if (error) {
      return res.status(400).json({
        success: false,
        message:
          error.code === "LIMIT_FILE_SIZE"
            ? "Resume must not exceed 5 MB."
            : error.message,
      });
    }

    next();
  });
};

module.exports = uploadResume;