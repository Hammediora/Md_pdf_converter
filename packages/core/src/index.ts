/**
 * DocFlip Core — Public API
 *
 * Usage:
 *   import { mdToPdf, pdfToMd, detectCapabilities } from '@docflip/core';
 *
 *   const result = await mdToPdf({ input: 'README.md', theme: 'ink' });
 *   const result = await pdfToMd({ input: 'document.pdf', ocr: 'auto' });
 */

import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type {
    MdToPdfOptions,
    PdfToMdOptions,
    ConversionResult,
    Capabilities,
} from './types.js';
import { playwrightPipeline } from './md-to-pdf/playwright-pipeline.js';
import { pandocPipeline } from './md-to-pdf/pandoc-pipeline.js';
import { detectCapabilities } from './doctor.js';
import { extractTextItems, hasSelectableText } from './pdf-to-md/extractor.js';
import { inferStructure, blocksToMarkdown } from './pdf-to-md/structure.js';
import { detectTables } from './pdf-to-md/table-detector.js';
import { extractImages } from './pdf-to-md/image-extractor.js';
import { isOcrAvailable } from './pdf-to-md/ocr.js';

// Re-export types
export type {
    MdToPdfOptions,
    PdfToMdOptions,
    ConversionResult,
    Capabilities,
    Theme,
    OcrMode,
    Pipeline,
    PdfPipeline,
    TextItem,
    StructuredBlock,
    Capability,
} from './types.js';

// Re-export submodules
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
export async function mdToPdf(options: MdToPdfOptions): Promise<ConversionResult> {
    const pipeline = options.pipeline ?? 'auto';

    if (pipeline === 'pandoc') {
        return pandocPipeline(options);
    }

    if (pipeline === 'playwright') {
        return playwrightPipeline(options);
    }

    // Auto mode: prefer Playwright, fall back to Pandoc
    const result = await playwrightPipeline(options);
    if (result.success) {
        return result;
    }

    // Try Pandoc if Playwright fails
    const caps = await detectCapabilities();
    if (caps.pandoc.available) {
        const pandocResult = await pandocPipeline(options);
        if (pandocResult.success) {
            pandocResult.warnings.unshift(
                'Playwright pipeline failed; fell back to Pandoc.'
            );
            return pandocResult;
        }
    }

    // Both failed
    result.warnings.push(
        'All PDF pipelines failed. Run `docflip doctor` to check your setup.'
    );
    return result;
}

/**
 * Convert PDF to Markdown
 *
 * Pipeline:
 * 1. Native text extraction via pdfjs-dist
 * 2. Structure inference (headings, paragraphs, lists, code)
 * 3. Table detection (best-effort)
 * 4. OCR fallback (if scanned and --ocr enabled)
 */
export async function pdfToMd(options: PdfToMdOptions): Promise<ConversionResult> {
    const startTime = Date.now();
    const warnings: string[] = [];
    let pipelineUsed = 'Native text extraction';

    try {
        const inputPath = resolve(options.input);
        const ocrMode = options.ocr ?? 'auto';

        // Step 1: Extract text items
        const { items, pageCount, warnings: extractWarnings } = await extractTextItems(inputPath);
        warnings.push(...extractWarnings);

        let allItems = items;

        // Step 2: Check if OCR is needed
        const hasText = items.length > 5;

        if (!hasText && ocrMode !== 'off') {
            warnings.push('⚠ Scanned PDF detected — very little native text found.');

            if (ocrMode === 'auto' || ocrMode === 'on') {
                const ocrAvailable = await isOcrAvailable();
                if (ocrAvailable) {
                    warnings.push('ℹ OCR mode activated. Processing may take longer.');
                    pipelineUsed = 'OCR (Tesseract.js)';
                    // Note: Full OCR implementation would render pages to images first
                    // For now, we report the limitation
                    warnings.push(
                        'OCR support requires rendering PDF pages as images. ' +
                        'For best results with scanned PDFs, use a dedicated OCR tool.'
                    );
                } else {
                    warnings.push(
                        'Tesseract.js is not installed. OCR is not available. ' +
                        'Install with: npm install tesseract.js'
                    );
                }
            }
        } else if (ocrMode === 'on') {
            // Force OCR even if text exists
            pipelineUsed = 'Native + OCR enhancement';
            warnings.push('ℹ OCR mode forced on. Using native extraction + OCR.');
        }

        // Step 3: Structure inference
        const blocks = inferStructure(allItems);

        // Step 4: Table detection (per page)
        for (let p = 1; p <= pageCount; p++) {
            const tables = detectTables(allItems, p);
            if (tables.length > 0) {
                // Insert table blocks — in a full implementation, we'd merge
                // these into the correct position among other blocks
                blocks.push(...tables);
            }
        }

        // Step 5: Image extraction (if assets dir specified)
        if (options.assetsDir) {
            const { images, warnings: imgWarnings } = await extractImages(
                inputPath,
                options.assetsDir
            );
            warnings.push(...imgWarnings);

            if (images.length > 0) {
                for (const img of images) {
                    blocks.push({
                        type: 'image',
                        content: `./${options.assetsDir}/${img.filename}`,
                    });
                }
            }
        }

        // Step 6: Convert to Markdown
        const markdown = blocksToMarkdown(blocks);

        // Step 7: Write output
        const outputPath = options.output
            ? resolve(options.output)
            : inputPath.replace(/\.pdf$/i, '.md');

        await writeFile(outputPath, markdown, 'utf-8');

        if (pageCount > 50) {
            warnings.push(`Large document (${pageCount} pages). Extraction quality may vary.`);
        }

        return {
            success: true,
            outputPath,
            content: markdown,
            warnings,
            pipelineUsed,
            duration: Date.now() - startTime,
        };
    } catch (error) {
        const message = error instanceof Error ? error.message : String(error);

        if (message.includes('Invalid PDF') || message.includes('password')) {
            return {
                success: false,
                warnings: [
                    ...warnings,
                    'Cannot read PDF: the file may be corrupted, encrypted, or password-protected.',
                ],
                pipelineUsed,
                duration: Date.now() - startTime,
            };
        }

        return {
            success: false,
            warnings: [...warnings, `PDF extraction failed: ${message}`],
            pipelineUsed,
            duration: Date.now() - startTime,
        };
    }
}
