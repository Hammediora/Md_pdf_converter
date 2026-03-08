/**
 * DocFlip Core — PDF Text Extractor
 * Extracts text items with position and font metadata using pdfjs-dist
 */
import type { TextItem } from '../types.js';
/**
 * Extract all text items from a PDF with position and font metadata
 */
export declare function extractTextItems(pdfPath: string): Promise<{
    items: TextItem[];
    pageCount: number;
    warnings: string[];
}>;
/**
 * Quick check: does the PDF have selectable text?
 */
export declare function hasSelectableText(pdfPath: string): Promise<boolean>;
//# sourceMappingURL=extractor.d.ts.map