/**
 * File upload and parsing utilities
 * Supports: PDF, DOCX, TXT, CSV, JSON
 */

export interface ExtractedContent {
  success: boolean;
  text?: string;
  fileName?: string;
  fileSize?: number;
  error?: string;
}

export async function extractTextFromFile(
  file: File
): Promise<ExtractedContent> {
  try {
    const fileName = file.name;
    const fileSize = file.size;
    const fileExt = fileName.split(".").pop()?.toLowerCase();

    // Check file size (max 50MB)
    if (fileSize > 50 * 1024 * 1024) {
      return {
        success: false,
        error: "File size exceeds 50MB limit",
      };
    }

    // Handle text files
    if (fileExt === "txt" || file.type === "text/plain") {
      const text = await file.text();
      return {
        success: true,
        text,
        fileName,
        fileSize,
      };
    }

    // Handle DOCX files
    if (
      fileExt === "docx" ||
      file.type ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ) {
      try {
        const mammoth = await import("mammoth");
        const arrayBuffer = await file.arrayBuffer();
        const result = await mammoth.extractRawText({ arrayBuffer });
        return {
          success: true,
          text: result.value,
          fileName,
          fileSize,
        };
      } catch (err) {
        return {
          success: false,
          error: "Failed to extract DOCX content",
        };
      }
    }

    // Handle PDF files
    if (fileExt === "pdf" || file.type === "application/pdf") {
      try {
        const pdfjsLib = await import("pdfjs-dist");
        pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        let fullText = "";

        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const textContent = await page.getTextContent();
          const pageText = textContent.items
            .map((item: any) => item.str)
            .join(" ");
          fullText += pageText + "\n";
        }

        return {
          success: true,
          text: fullText,
          fileName,
          fileSize,
        };
      } catch (err) {
        return {
          success: false,
          error: "Failed to extract PDF content",
        };
      }
    }

    // Handle CSV
    if (fileExt === "csv") {
      const text = await file.text();
      return {
        success: true,
        text,
        fileName,
        fileSize,
      };
    }

    // Unsupported format
    return {
      success: false,
      error: `Unsupported file format: ${fileExt}. Supported: PDF, DOCX, TXT, CSV`,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "File processing failed",
    };
  }
}

export function validateContent(text: string): {
  valid: boolean;
  length: number;
  error?: string;
} {
  const cleanText = text.trim();
  const length = cleanText.length;

  if (length < 100) {
    return {
      valid: false,
      length,
      error: "Content must be at least 100 characters",
    };
  }

  if (length > 200000) {
    return {
      valid: false,
      length,
      error: "Content exceeds 200,000 character limit",
    };
  }

  return { valid: true, length };
}

export function cleanText(text: string): string {
  return text
    .replace(/\s+/g, " ")
    .replace(/\n\s*\n/g, "\n")
    .trim();
}
