const express = require("express");
const { analyzeImageUpload } = require("../controllers/imageController");
const { imageUpload } = require("../utils/upload");

const router = express.Router();

router.post("/", imageUpload.single("image"), analyzeImageUpload);

module.exports = router;
