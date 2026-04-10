const express = require("express");
const { generateFlashcards } = require("../controllers/flashcardsController");

const router = express.Router();

router.post("/", generateFlashcards);

module.exports = router;
