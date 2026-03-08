/**
 * DocFlip CLI — pdf2md Command
 * Convert PDF files to Markdown
 */

import { Command } from 'commander';
import { pdfToMd } from '@docflip/core';
import type { OcrMode } from '@docflip/core';
import { resolve } from 'node:path';

export function createPdf2MdCommand(): Command {
    const cmd = new Command('pdf2md')
        .description('Convert PDF to Markdown')
        .argument('<input>', 'Input PDF file')
        .option('-o, --output <path>', 'Output Markdown path')
        .option('--assets <dir>', 'Directory for extracted images', './assets')
        .option('--ocr <mode>', 'OCR mode: auto, on, off', 'auto')
        .option('--force <pipeline>', 'Force pipeline: native or ocr')
        .action(async (input: string, opts) => {
            try {
                const inputPath = resolve(input);
                const ocrMode = validateOcrMode(opts.ocr);

                console.log(`Converting ${inputPath} → Markdown...`);

                const result = await pdfToMd({
                    input: inputPath,
                    output: opts.output ? resolve(opts.output) : undefined,
                    assetsDir: opts.assets,
                    ocr: ocrMode,
                });

                if (result.warnings.length > 0) {
                    console.log('');
                    for (const w of result.warnings) {
                        console.log(`  ⚠ ${w}`);
                    }
                }

                if (result.success) {
                    console.log(`\n  ✓ Markdown created: ${result.outputPath}`);
                    console.log(`    Pipeline: ${result.pipelineUsed}`);
                    console.log(`    Duration: ${result.duration}ms`);
                } else {
                    console.error('\n  ✗ Conversion failed.');
                    process.exit(1);
                }
            } catch (error) {
                const msg = error instanceof Error ? error.message : String(error);
                console.error(`Error: ${msg}`);
                process.exit(1);
            }
        });

    return cmd;
}

function validateOcrMode(mode: string): OcrMode {
    if (mode === 'auto' || mode === 'on' || mode === 'off') return mode;
    console.error(`Invalid OCR mode "${mode}". Use: auto, on, off`);
    process.exit(1);
}
