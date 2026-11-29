const MAX_EXTRACTED_CHARACTERS = 30000;

export async function extractCourtDocumentText(file) {
  const name = String(file?.name || "").toLowerCase();
  let text = "";

  if (name.endsWith(".txt")) {
    text = await file.text();
  } else if (name.endsWith(".docx")) {
    const mammothModule = await import("mammoth/mammoth.browser");
    const mammoth = mammothModule.default || mammothModule;
    const result = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
    text = result.value || "";
  } else if (name.endsWith(".pdf")) {
    const [pdfjsLib, workerModule] = await Promise.all([
      import("pdfjs-dist/legacy/build/pdf.mjs"),
      import("pdfjs-dist/legacy/build/pdf.worker.mjs?url"),
    ]);
    pdfjsLib.GlobalWorkerOptions.workerSrc = workerModule.default;
    const pdf = await pdfjsLib.getDocument({
      data: new Uint8Array(await file.arrayBuffer()),
    }).promise;
    const pages = [];
    try {
      for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
        const page = await pdf.getPage(pageNumber);
        const content = await page.getTextContent();
        pages.push(content.items.map((item) => ("str" in item ? item.str : "")).join(" "));
      }
    } finally {
      await pdf.destroy();
    }
    text = pages.join("\n");
  } else {
    throw new Error("Only PDF, DOCX, and TXT files can be text-extracted.");
  }

  const cleaned = text.split(String.fromCharCode(0)).join("").trim();
  if (!cleaned) {
    throw new Error("No selectable text was found. Scanned PDFs require OCR; paste the document text manually before running extraction.");
  }
  return cleaned.slice(0, MAX_EXTRACTED_CHARACTERS);
}
