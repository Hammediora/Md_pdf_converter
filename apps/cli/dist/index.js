/**
 * DocFlip CLI — Main Entry Point
 */
import { Command } from 'commander';
import { createMd2PdfCommand } from './commands/md2pdf.js';
import { createPdf2MdCommand } from './commands/pdf2md.js';
import { createDoctorCommand } from './commands/doctor.js';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
const __dirname = dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(readFileSync(resolve(__dirname, '..', 'package.json'), 'utf-8'));
const program = new Command()
    .name('docflip')
    .description('DocFlip — Production-grade Markdown ⇄ PDF converter')
    .version(pkg.version, '-v, --version', 'Display version number');
program.addCommand(createMd2PdfCommand());
program.addCommand(createPdf2MdCommand());
program.addCommand(createDoctorCommand());
// Help text customization
program.addHelpText('after', `
Examples:
  $ docflip md2pdf README.md -o docs/README.pdf
  $ docflip md2pdf README.md --theme ink --watch
  $ docflip pdf2md document.pdf -o output.md --assets ./images
  $ docflip pdf2md scan.pdf --ocr on
  $ docflip doctor
  $ cat input.md | docflip md2pdf -o output.pdf
`);
program.parse();
//# sourceMappingURL=index.js.map