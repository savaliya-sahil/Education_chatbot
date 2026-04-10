const fs = require("fs");
const path = require("path");
const pdfParse = require("pdf-parse");
const { askGroq } = require("../utils/groq");
const { createResponsePdf } = require("../utils/pdfGenerator");

async function analyzePdfUpload(req, res) {
  let filePath = "";
  try {
    if (!req.file) {
      return res.status(400).json({
        error: "Ji khoooseee ji 😄✨ PDF file bhejo please."
      });
    }

    filePath = req.file.path;

    const fileBuffer = await fs.promises.readFile(filePath);
    const parsed = await pdfParse(fileBuffer, { max: 3 });

    const extractedText = (parsed?.text || "").replace(/\s+/g, " ").trim();

    if (!extractedText) {
      return res.status(422).json({
        error: "Ji khoooseee ji 😄✨ PDF me readable text nahi mila, clear PDF upload karo."
      });
    }

    const trimmedText = extractedText.slice(0, 7000);
    const notes = await askGroq(trimmedText);

    return res.json({
      message: "PDF processed",
      extractedText: trimmedText,
      notes
    });
  } catch (error) {
    console.error("PDF error:", error.message);
    if (error.message && error.message.toLowerCase().includes("invalid pdf")) {
      return res.status(400).json({
        error: "Ji khoooseee ji 😄✨ PDF readable nahi hai, valid PDF upload karo."
      });
    }

    return res.status(500).json({
      error: "Ji khoooseee ji 😄✨ PDF process nahi ho paaya, thoda chhota file upload karo."
    });
  } finally {
    if (filePath) {
      fs.promises.unlink(filePath).catch(() => null);
    }
  }
}

async function generatePdfFromResponse(req, res) {
  try {
    const { title = "PenguDrive Notes", content = "" } = req.body;

    if (!content.trim()) {
      return res.status(400).json({ error: "content is required" });
    }

    const outPath = path.join(__dirname, "..", "uploads", `response-${Date.now()}.pdf`);
    await createResponsePdf(outPath, title, content);

    return res.json({
      message: "PDF generated",
      fileUrl: `/uploads/${path.basename(outPath)}`
    });
  } catch (error) {
    console.error("Generate PDF error:", error.message);
    return res.status(500).json({ error: "Failed to generate PDF" });
  }
}

module.exports = {
  analyzePdfUpload,
  generatePdfFromResponse
};
