const multer = require("multer");
const path = require("path");

const uploadDir = path.join(__dirname, "..", "uploads");

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const safeName = file.originalname.replace(/\s+/g, "-");
    cb(null, `${Date.now()}-${safeName}`);
  }
});

const imageFileFilter = (_req, file, cb) => {
  const allowed = ["image/jpeg", "image/jpg", "image/png"];
  if (!allowed.includes(file.mimetype)) {
    cb(new Error("ONLY_IMAGE_ALLOWED"));
    return;
  }
  cb(null, true);
};

const pdfFileFilter = (_req, file, cb) => {
  if (file.mimetype !== "application/pdf") {
    cb(new Error("ONLY_PDF_ALLOWED"));
    return;
  }
  cb(null, true);
};

const commonLimits = {
  fileSize: 5 * 1024 * 1024
};

const imageUpload = multer({
  storage,
  limits: commonLimits,
  fileFilter: imageFileFilter
});

const pdfUpload = multer({
  storage,
  limits: commonLimits,
  fileFilter: pdfFileFilter
});

module.exports = {
  imageUpload,
  pdfUpload
};
