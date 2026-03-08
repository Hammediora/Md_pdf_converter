/**
 * DocFlip CLI — md2pdf Command
 * Convert Markdown files to PDF
 */

import { Command } from 'commander';
import { mdToPdf } from '@docflip/core';
import type { Theme, Pipeline } from '@docflip/core';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export function createMd2PdfCommand(): Command {
    const cmd = new Command('md2pdf')
        .description('Convert Markdown to PDF')
        .argument('[input]', 'Input Markdown file (or use stdin)')
        .option('-o, --output <path>', 'Output PDF path')
        .option('--theme <theme>', 'Theme: light or ink', 'light')
        .option('--force <pipeline>', 'Force pipeline: playwright or pandoc')
        .option('--watch', 'Watch input file for changes')
        .action(async (input: string | undefined, opts) => {
            try {
                let markdown: string | undefined;
                let inputPath: string | undefined;

                // Handle stdin piping
                if (!input && !process.stdin.isTTY) {
                    markdown = readFileSync(0, 'utf-8'); // Read from stdin
                    if (!opts.output) {
                        console.error('Error: --output (-o) is required when reading from stdin.');
                        process.exit(1);
                    }
                } else if (!input) {
                    console.error('Error: Please provide an input Markdown file or pipe content via stdin.');
                    process.exit(1);
                } else {
                    inputPath = resolve(input);
                }

                const theme = validateTheme(opts.theme);
                const pipeline = opts.force ? validatePipeline(opts.force) : 'auto';

                console.log(`Converting${inputPath ? ` ${inputPath}` : ' stdin'} → PDF...`);

                const doConvert = async () => {
                    const result = await mdToPdf({
                        input: inputPath || markdown!,
                        output: opts.output ? resolve(opts.output) : undefined,
                        theme,
                        pipeline,
                        isContent: !inputPath,
                    });

                    if (result.warnings.length > 0) {
                        for (const w of result.warnings) {
                            console.log(`  ⚠ ${w}`);
                        }
                    }

                    if (result.success) {
                        console.log(`  ✓ PDF created: ${result.outputPath}`);
                        console.log(`    Pipeline: ${result.pipelineUsed}`);
                        console.log(`    Duration: ${result.duration}ms`);
                    } else {
                        console.error('  ✗ Conversion failed.');
                        process.exit(1);
                    }
                };

                await doConvert();

                // Watch mode
                if (opts.watch && inputPath) {
                    console.log(`\n  Watching ${inputPath} for changes... (Ctrl+C to stop)`);
                    try {
                        const chokidar = await import('chokidar');
                        const watcher = chokidar.default.watch(inputPath, {
                            persistent: true,
                            ignoreInitial: true,
                        });
                        watcher.on('change', async () => {
                            console.log(`\n  File changed, reconverting...`);
                            await doConvert();
                        });
                    } catch {
                        console.error('  ⚠ Watch mode requires chokidar. Install: npm install chokidar');
                        process.exit(1);
                    }
                }
            } catch (error) {
                const msg = error instanceof Error ? error.message : String(error);
                console.error(`Error: ${msg}`);
                process.exit(1);
            }
        });

    return cmd;
}

function validateTheme(theme: string): Theme {
    if (theme === 'light' || theme === 'ink') return theme;
    console.error(`Invalid theme "${theme}". Use: light, ink`);
    process.exit(1);
}

function validatePipeline(pipeline: string): Pipeline {
    if (pipeline === 'playwright' || pipeline === 'pandoc') return pipeline;
    console.error(`Invalid pipeline "${pipeline}". Use: playwright, pandoc`);
    process.exit(1);
}
