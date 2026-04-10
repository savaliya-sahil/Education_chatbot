const express = require("express");
const { generateRevisionChit } = require("../controllers/revisionController");

const router = express.Router();

router.post("/", generateRevisionChit);

module.exports = router;
