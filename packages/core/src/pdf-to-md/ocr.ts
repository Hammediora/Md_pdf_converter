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
export async function ocrPage(
    pageImageBuffer: Buffer | Uint8Array,
    pageNumber: number
): Promise<{ items: TextItem[]; warnings: string[] }> {
    const warnings: string[] = [];
    const items: TextItem[] = [];

    try {
        const Tesseract = await import('tesseract.js');

        const worker = await Tesseract.createWorker('eng');
        const result = await worker.recognize(Buffer.from(pageImageBuffer));

        if (result.data.words) {
            for (const word of result.data.words) {
                items.push({
                    text: word.text,
                    x: word.bbox.x0,
                    y: word.bbox.y0,
                    width: word.bbox.x1 - word.bbox.x0,
                    height: word.bbox.y1 - word.bbox.y0,
                    fontSize: word.bbox.y1 - word.bbox.y0, // Approximate from bbox height
                    fontName: 'ocr-detected',
                    isBold: false,
                    isItalic: false,
                    isMonospace: false,
                    pageNumber,
                });
            }
        }

        if (result.data.confidence < 50) {
            warnings.push(
                `OCR confidence on page ${pageNumber} is low (${Math.round(result.data.confidence)}%). ` +
                'Results may be inaccurate. Possible causes: low-DPI scan, handwritten text, or non-English content.'
            );
        }

        await worker.terminate();

        return { items, warnings };
    } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        warnings.push(`OCR failed on page ${pageNumber}: ${message}`);
        return { items: [], warnings };
    }
}

/**
 * Check if Tesseract.js is available
 */
export async function isOcrAvailable(): Promise<boolean> {
    try {
        await import('tesseract.js');
        return true;
    } catch {
        return false;
    }
}
