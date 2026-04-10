const express = require("express");
const { generateOrEvaluateQuiz } = require("../controllers/quizController");

const router = express.Router();

router.post("/", generateOrEvaluateQuiz);

module.exports = router;
