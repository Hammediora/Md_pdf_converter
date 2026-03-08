/**
 * DocFlip Core — PDF Text Extractor
 * Extracts text items with position and font metadata using pdfjs-dist
 */

import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { TextItem } from '../types.js';

interface PdfJsTextItem {
    str: string;
    dir: string;
    width: number;
    height: number;
    transform: number[];
    fontName: string;
    hasEOL: boolean;
}

interface PdfJsStyles {
    [fontName: string]: {
        fontFamily: string;
        ascent: number;
        descent: number;
        vertical?: boolean;
    };
}

/**
 * Extract all text items from a PDF with position and font metadata
 */
export async function extractTextItems(pdfPath: string): Promise<{
    items: TextItem[];
    pageCount: number;
    warnings: string[];
}> {
    const warnings: string[] = [];
    const allItems: TextItem[] = [];

    try {
        const pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.mjs');

        const data = await readFile(resolve(pdfPath));
        const uint8Array = new Uint8Array(data);

        const loadingTask = pdfjsLib.getDocument({ data: uint8Array });
        const pdf = await loadingTask.promise;
        const pageCount = pdf.numPages;

        for (let pageNum = 1; pageNum <= pageCount; pageNum++) {
            const page = await pdf.getPage(pageNum);
            const textContent = await page.getTextContent();
            const styles = textContent.styles as PdfJsStyles;

            for (const item of textContent.items) {
                const textItem = item as PdfJsTextItem;
                if (!textItem.str || textItem.str.trim() === '') continue;

                const fontName = textItem.fontName || '';
                const fontStyle = styles[fontName] || {};
                const fontFamily = fontStyle.fontFamily || '';

                // Detect font characteristics from name
                const isBold = /bold/i.test(fontName) || /bold/i.test(fontFamily);
                const isItalic = /italic|oblique/i.test(fontName) || /italic/i.test(fontFamily);
                const isMonospace = /mono|courier|consolas|menlo/i.test(fontName) || /mono|courier/i.test(fontFamily);

                // Transform matrix: [scaleX, skewX, skewY, scaleY, translateX, translateY]
                const transform = textItem.transform;
                const fontSize = Math.abs(transform[3]) || Math.abs(transform[0]) || 12;
                const x = transform[4];
                const y = transform[5];

                allItems.push({
                    text: textItem.str,
                    x,
                    y,
                    width: textItem.width,
                    height: textItem.height || fontSize,
                    fontSize: Math.round(fontSize * 100) / 100,
                    fontName,
                    isBold,
                    isItalic,
                    isMonospace,
                    pageNumber: pageNum,
                });
            }
        }

        if (allItems.length === 0) {
            warnings.push('No text content found in PDF. This may be a scanned document — consider enabling OCR.');
        }

        return { items: allItems, pageCount, warnings };
    } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        warnings.push(`PDF text extraction failed: ${message}`);
        return { items: [], pageCount: 0, warnings };
    }
}

/**
 * Quick check: does the PDF have selectable text?
 */
export async function hasSelectableText(pdfPath: string): Promise<boolean> {
    const { items } = await extractTextItems(pdfPath);
    // Consider it "has text" if we get more than a few items
    return items.length > 5;
}
