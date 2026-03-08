/**
 * DocFlip Core — System Dependency Detection
 */

import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import type { Capability, Capabilities } from './types.js';

const execFileAsync = promisify(execFile);

async function detectPandoc(): Promise<Capability> {
    try {
        const { stdout } = await execFileAsync('pandoc', ['--version'], { timeout: 5000 });
        const versionMatch = stdout.match(/pandoc\s+([\d.]+)/i);
        return {
            name: 'Pandoc',
            available: true,
            version: versionMatch?.[1] ?? 'unknown',
        };
    } catch {
        return { name: 'Pandoc', available: false };
    }
}

async function detectPlaywright(): Promise<Capability> {
    try {
        // Check if playwright/chromium can be resolved
        const playwrightPath = await import.meta.resolve?.('playwright');
        return {
            name: 'Playwright (Chromium)',
            available: true,
            version: 'bundled',
            path: playwrightPath,
        };
    } catch {
        // Fallback: try to import it directly
        try {
            await import('playwright');
            return {
                name: 'Playwright (Chromium)',
                available: true,
                version: 'bundled',
            };
        } catch {
            return { name: 'Playwright (Chromium)', available: false };
        }
    }
}

async function detectTesseract(): Promise<Capability> {
    // Check for system Tesseract binary
    try {
        const { stdout } = await execFileAsync('tesseract', ['--version'], { timeout: 5000 });
        const versionMatch = stdout.match(/tesseract\s+([\d.]+)/i);
        return {
            name: 'Tesseract OCR (system)',
            available: true,
            version: versionMatch?.[1] ?? 'unknown',
        };
    } catch {
        // Fall back to tesseract.js
        try {
            await import('tesseract.js');
            return {
                name: 'Tesseract OCR (tesseract.js)',
                available: true,
                version: 'js-bundled',
            };
        } catch {
            return { name: 'Tesseract OCR', available: false };
        }
    }
}

export async function detectCapabilities(): Promise<Capabilities> {
    const [playwright, pandoc, tesseract] = await Promise.all([
        detectPlaywright(),
        detectPandoc(),
        detectTesseract(),
    ]);

    const lines: string[] = [];
    lines.push('DocFlip — System Capabilities Report');
    lines.push('─'.repeat(40));

    for (const cap of [playwright, pandoc, tesseract]) {
        const status = cap.available ? '✓' : '✗';
        const version = cap.version ? ` (${cap.version})` : '';
        lines.push(`  ${status}  ${cap.name}${version}`);
    }

    lines.push('');

    if (!playwright.available) {
        lines.push('⚠  Playwright not found. MD→PDF conversion will not work.');
        lines.push('   Run: npm install playwright');
    }

    if (!pandoc.available) {
        lines.push('ℹ  Pandoc not found. LaTeX PDF pipeline unavailable (optional).');
        lines.push('   Install: https://pandoc.org/installing.html');
    }

    if (!tesseract.available) {
        lines.push('ℹ  Tesseract not found. OCR will not be available for scanned PDFs.');
        lines.push('   Run: npm install tesseract.js');
    }

    return {
        playwright,
        pandoc,
        tesseract,
        summary: lines.join('\n'),
    };
}
