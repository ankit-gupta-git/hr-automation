/**
 * Client-Side PDF Text Extractor
 * Uses pdfjs-dist with fallback
 */

export async function extractTextFromPDF(file) {
  if (typeof window === "undefined") return "";

  try {
    const arrayBuffer = await file.arrayBuffer();
    
    // Dynamic import to prevent SSR bundling
    const pdfjsLib = await import("pdfjs-dist/legacy/build/pdf.js");
    
    if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version || "3.11.174"}/pdf.worker.min.js`;
    }

    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;
    let fullText = "";

    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const textContent = await page.getTextContent();
      const pageText = textContent.items.map((item) => item.str).join(" ");
      fullText += pageText + "\n";
    }

    return fullText.trim();
  } catch (error) {
    console.warn("PDF parser notice, applying binary text stream extraction:", error);
    return await fallbackTextRead(file);
  }
}

async function fallbackTextRead(file) {
  try {
    const text = await file.text();
    const clean = text.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x9F]/g, " ");
    return clean.slice(0, 5000);
  } catch {
    return "";
  }
}
