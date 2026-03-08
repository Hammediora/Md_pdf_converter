/**
 * DocFlip Core — OCR Module
 * Tesseract.js fallback for scanned PDFs
 */
import type { TextItem } from '../types.js';
/**
 * Perform OCR on a PDF page image using Tesseract.js
 * This is used as a fallback when native text extraction yields no content.
 *
 * NOTE: Requires pages to be rendered as images first.
 * In practice, we use pdfjs-dist to render pages to canvas/buffer.
 */
export declare function ocrPage(pageImageBuffer: Buffer | Uint8Array, pageNumber: number): Promise<{
    items: TextItem[];
    warnings: string[];
}>;
/**
 * Check if Tesseract.js is available
 */
export declare function isOcrAvailable(): Promise<boolean>;
//# sourceMappingURL=ocr.d.ts.map