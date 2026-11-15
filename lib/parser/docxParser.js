/**
 * Client-Side DOCX Text Extractor using Mammoth.js
 */

export async function extractTextFromDOCX(file) {
  try {
    const mammoth = await import("mammoth");
    const arrayBuffer = await file.arrayBuffer();

    const result = await mammoth.extractRawText({ arrayBuffer });
    return result.value || "";
  } catch (error) {
    console.error("DOCX parsing error:", error);
    try {
      const text = await file.text();
      return text.replace(/<[^>]+>/g, " ").slice(0, 5000);
    } catch {
      return "";
    }
  }
}

