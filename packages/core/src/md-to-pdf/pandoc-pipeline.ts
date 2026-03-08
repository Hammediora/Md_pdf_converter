/**
 * DocFlip Core — Pandoc PDF Pipeline (optional fallback)
 * Converts Markdown to PDF using system-installed Pandoc
 */

import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import type { MdToPdfOptions, ConversionResult } from '../types.js';

const execFileAsync = promisify(execFile);

export async function pandocPipeline(
    options: MdToPdfOptions
): Promise<ConversionResult> {
    const startTime = Date.now();
    const warnings: string[] = [];

    try {
        // If input is content, write to temp file
        let inputPath: string;
        let tempFile = false;

        if (options.isContent) {
            inputPath = resolve(process.cwd(), '.docflip-temp-input.md');
            await writeFile(inputPath, options.input, 'utf-8');
            tempFile = true;
        } else {
            inputPath = resolve(options.input);
        }

        const outputPath = resolve(
            options.output ?? options.input.replace(/\.md$/i, '.pdf')
        );

        const args = [
            inputPath,
            '-o', outputPath,
            '--pdf-engine=xelatex',
            '-V', 'geometry:margin=1in',
            '-V', 'mainfont:Inter',
            '-V', 'monofont:JetBrains Mono',
            '--highlight-style', options.theme === 'ink' ? 'breezedark' : 'tango',
            '--from', 'markdown+gfm_auto_identifiers+pipe_tables+task_lists',
            '--standalone',
        ];

        const { stderr } = await execFileAsync('pandoc', args, {
            timeout: 60000,
            cwd: dirname(inputPath),
        });

        if (stderr) {
            warnings.push(`Pandoc warnings: ${stderr}`);
        }

        // Cleanup temp file
        if (tempFile) {
            const { unlink } = await import('node:fs/promises');
            await unlink(inputPath).catch(() => { });
        }

        return {
            success: true,
            outputPath,
            warnings,
            pipelineUsed: 'Pandoc (LaTeX)',
            duration: Date.now() - startTime,
        };
    } catch (error) {
        const message = error instanceof Error ? error.message : String(error);

        if (message.includes('ENOENT')) {
            return {
                success: false,
                warnings: [
                    'Pandoc is not installed or not in PATH.',
                    'Install from: https://pandoc.org/installing.html',
                ],
                pipelineUsed: 'Pandoc (LaTeX)',
                duration: Date.now() - startTime,
            };
        }

        return {
            success: false,
            warnings: [...warnings, `Pandoc pipeline failed: ${message}`],
            pipelineUsed: 'Pandoc (LaTeX)',
            duration: Date.now() - startTime,
        };
    }
}
