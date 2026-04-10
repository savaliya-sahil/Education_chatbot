const fs = require("fs");
const Tesseract = require("tesseract.js");
const { askGroq } = require("../utils/groq");

async function analyzeImageUpload(req, res) {
  let filePath = "";
  try {
    if (!req.file) {
      return res.status(400).json({
        error: "Ji khoooseee ji 😄✨ image file bhejo (jpg/png)."
      });
    }

    filePath = req.file.path;

    const ocr = await Tesseract.recognize(filePath, "eng");
    const extractedText = (ocr?.data?.text || "").trim();

    if (!extractedText) {
      return res.status(422).json({
        error: "Ji khoooseee ji 😄✨ image clear nahi hai, please clear image upload karo."
      });
    }

    const reply = await askGroq(extractedText.slice(0, 3000));

    return res.json({
      message: "Image analyzed successfully",
      extractedText,
      result: reply
    });
  } catch (error) {
    console.error("Image analyze error:", error.message);
    return res.status(500).json({
      error: "Ji khoooseee ji 😄✨ image process nahi ho paayi, please dobara try karo."
    });
  } finally {
    if (filePath) {
      fs.promises.unlink(filePath).catch(() => null);
    }
  }
}

module.exports = { analyzeImageUpload };
