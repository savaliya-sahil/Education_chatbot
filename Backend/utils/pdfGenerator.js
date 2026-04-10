const fs = require("fs");
const PDFDocument = require("pdfkit");

function createResponsePdf(filePath, title, content) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 40 });
    const stream = fs.createWriteStream(filePath);

    doc.pipe(stream);
    doc.fontSize(20).text(title, { underline: true });
    doc.moveDown();
    doc.fontSize(12).text(content || "No content", {
      align: "left",
      lineGap: 4
    });
    doc.end();

    stream.on("finish", () => resolve(filePath));
    stream.on("error", reject);
  });
}

module.exports = { createResponsePdf };
