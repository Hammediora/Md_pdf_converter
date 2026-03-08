/**
 * DocFlip Core — Public API
 *
 * Usage:
 *   import { mdToPdf, pdfToMd, detectCapabilities } from '@docflip/core';
 *
 *   const result = await mdToPdf({ input: 'README.md', theme: 'ink' });
 *   const result = await pdfToMd({ input: 'document.pdf', ocr: 'auto' });
 */
import type { MdToPdfOptions, PdfToMdOptions, ConversionResult } from './types.js';
export type { MdToPdfOptions, PdfToMdOptions, ConversionResult, Capabilities, Theme, OcrMode, Pipeline, PdfPipeline, TextItem, StructuredBlock, Capability, } from './types.js';
export { detectCapabilities } from './doctor.js';
export { renderMarkdownToHtml, renderMarkdownToBody } from './md-to-pdf/renderer.js';
export { getThemeCSS } from './md-to-pdf/themes.js';
/**
 * Convert Markdown to PDF
 *
 * Auto-selects the best available pipeline:
 * 1. Playwright (Chromium) — primary, zero system deps
 * 2. Pandoc (LaTeX) — optional, requires system install
 *
 * Use `pipeline: 'pandoc'` or `pipeline: 'playwright'` to force a specific pipeline.
 */
export declare function mdToPdf(options: MdToPdfOptions): Promise<ConversionResult>;
/**
 * Convert PDF to Markdown
 *
 * Pipeline:
 * 1. Native text extraction via pdfjs-dist
 * 2. Structure inference (headings, paragraphs, lists, code)
 * 3. Table detection (best-effort)
 * 4. OCR fallback (if scanned and --ocr enabled)
 */
export declare function pdfToMd(options: PdfToMdOptions): Promise<ConversionResult>;
//# sourceMappingURL=index.d.ts.map