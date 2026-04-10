const express = require("express");
const { getProgress, saveNote } = require("../controllers/progressController");

const router = express.Router();

router.get("/", getProgress);
router.post("/", saveNote);

module.exports = router;
