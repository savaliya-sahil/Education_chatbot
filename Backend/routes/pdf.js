const express = require("express");
const { analyzePdfUpload, generatePdfFromResponse } = require("../controllers/pdfController");
const { pdfUpload } = require("../utils/upload");

const router = express.Router();

router.post("/upload-pdf", pdfUpload.single("pdf"), analyzePdfUpload);
router.post("/generate-pdf", generatePdfFromResponse);

module.exports = router;
