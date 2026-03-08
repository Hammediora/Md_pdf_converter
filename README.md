# DocFlip

> Production-grade Markdown ⇄ PDF converter with CLI, desktop app, and reusable library.

## Quick Start

```bash
# Install dependencies
npm install

# Install Playwright's Chromium browser
npx playwright install chromium

# Build all packages
npm run build

# Run the CLI
npx docflip md2pdf examples/sample.md -o output.pdf
npx docflip pdf2md document.pdf -o output.md
npx docflip doctor

# Launch the desktop app
npm run dev:desktop
```

## Features

- **Markdown → PDF**: GFM-compliant with syntax highlighting, tables, images, and themes (Light / Ink)
- **PDF → Markdown**: Native text extraction with structure inference, best-effort table detection, OCR fallback
- **CLI** (`docflip`): Full-featured command-line tool with piping, watch mode, and system dependency detection
- **Desktop App**: Electron app with Apple-like UI, drag & drop, live preview, and export
- **Library**: Reusable `@docflip/core` package for programmatic use

## Project Structure

```
├── packages/
│   └── core/               # @docflip/core — conversion engine
│       └── src/
│           ├── md-to-pdf/   # Markdown → PDF pipelines
│           ├── pdf-to-md/   # PDF → Markdown pipeline
│           ├── doctor.ts    # System dependency detection
│           └── types.ts     # Shared types
├── apps/
│   ├── cli/                 # docflip CLI
│   └── desktop/             # Electron desktop app
├── tests/
│   ├── unit/                # Unit tests
│   └── fixtures/            # Test fixture files
├── examples/                # Sample files
└── docs/                    # Documentation
```

## CLI Reference

| Command | Description |
|---|---|
| `docflip md2pdf <file>` | Convert Markdown to PDF |
| `docflip pdf2md <file>` | Convert PDF to Markdown |
| `docflip doctor` | Check system dependencies |
| `docflip --version` | Show version |

### md2pdf options

```
-o, --output <path>     Output PDF path
--theme <light|ink>     PDF theme (default: light)
--force <pipeline>      Force: playwright or pandoc
--watch                 Watch for file changes
```

### pdf2md options

```
-o, --output <path>     Output Markdown path
--assets <dir>          Image assets directory (default: ./assets)
--ocr <auto|on|off>     OCR mode (default: auto)
```

### Piping

```bash
cat README.md | docflip md2pdf -o readme.pdf
```

## System Dependencies

| Dependency | Required | Purpose |
|---|---|---|
| **Node.js** ≥ 18 | Yes | Runtime |
| **Playwright Chromium** | Yes (auto-installed) | PDF rendering |
| Pandoc | Optional | LaTeX PDF pipeline |
| Tesseract.js | Optional (npm) | OCR for scanned PDFs |

Run `docflip doctor` to check what's available.

## Library Usage

```typescript
import { mdToPdf, pdfToMd, detectCapabilities } from '@docflip/core';

// Markdown → PDF
const result = await mdToPdf({
  input: 'README.md',
  output: 'readme.pdf',
  theme: 'ink',
});

// PDF → Markdown
const result = await pdfToMd({
  input: 'document.pdf',
  output: 'document.md',
  ocr: 'auto',
  assetsDir: './images',
});

// Check capabilities
const caps = await detectCapabilities();
console.log(caps.summary);
```

## Desktop App Shortcuts

| Shortcut | Action |
|---|---|
| `Cmd/Ctrl + O` | Open file |
| `Cmd/Ctrl + E` | Export |
| `Cmd/Ctrl + ,` | Settings |
| `Esc` | Close settings |

## Known Limitations

1. **PDF → Markdown is inherently lossy.** PDFs don't store semantic structure. Works well on native, well-structured PDFs, but may struggle with complex layouts, forms, or heavily designed documents.
2. **Table detection is best-effort.** Simple grid-aligned tables work; merged cells, rotated text, or invisible borders may not.
3. **OCR depends on scan quality.** Tesseract.js is solid but not state-of-the-art. Handwritten text and low-DPI scans will produce poor results.
4. **Pandoc requires system install.** For LaTeX-quality output, install Pandoc + a TeX distribution separately.
5. **Desktop app bundle is ~150 MB.** Electron includes Chromium — this is a known tradeoff.

## License

MIT
