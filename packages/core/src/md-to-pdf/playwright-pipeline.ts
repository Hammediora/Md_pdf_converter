/**
 * DocFlip Core — Playwright PDF Pipeline
 * Converts HTML to PDF using Playwright's Chromium engine
 */

import type { MdToPdfOptions, ConversionResult } from '../types.js';
import { renderMarkdownToHtml } from './renderer.js';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

export async function playwrightPipeline(
    options: MdToPdfOptions
): Promise<ConversionResult> {
    const startTime = Date.now();
    const warnings: string[] = [];

    try {
        // Dynamic import playwright to avoid hard dependency at load time
        const { chromium } = await import('playwright');

        // Get markdown content
        let markdown: string;
        if (options.isContent) {
            markdown = options.input;
        } else {
            const inputPath = resolve(options.input);
            markdown = await readFile(inputPath, 'utf-8');
        }

        // Render to HTML
        const html = renderMarkdownToHtml(markdown, options.theme ?? 'light');

        // Launch browser and print PDF
        const browser = await chromium.launch({ headless: true });
        const page = await browser.newPage();

        // Set content with base URL for relative image resolution
        const baseUrl = options.isContent
            ? `file://${process.cwd()}/`
            : `file://${resolve(options.input, '..')}/`;

        await page.setContent(html, { waitUntil: 'networkidle' });

        // Wait for fonts and images to load
        await page.waitForTimeout(500);

        // Generate PDF
        const outputPath = options.output ?? options.input.replace(/\.md$/i, '.pdf');
        await page.pdf({
            path: resolve(outputPath),
            format: 'A4',
            margin: {
                top: '48px',
                bottom: '48px',
                left: '56px',
                right: '56px',
            },
            printBackground: true,
            preferCSSPageSize: false,
        });

        await browser.close();

        return {
            success: true,
            outputPath: resolve(outputPath),
            warnings,
            pipelineUsed: 'Playwright (Chromium)',
            duration: Date.now() - startTime,
        };
    } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        return {
            success: false,
            warnings: [...warnings, `Playwright pipeline failed: ${message}`],
            pipelineUsed: 'Playwright (Chromium)',
            duration: Date.now() - startTime,
        };
    }
}
