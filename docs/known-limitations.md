# Known Limitations

DocFlip is designed to be honest about what it can and cannot do.

## PDF → Markdown

### Inherently Lossy
PDFs are a visual format — they store how content **looks**, not what it **means**. Our extraction heuristics work well on:
- ✅ Native PDFs generated from word processors or typesetting systems
- ✅ Documents with clear heading hierarchy (font size differences)
- ✅ Simple, well-structured tables

They struggle with:
- ❌ Multi-column layouts (content may appear in wrong reading order)
- ❌ Complex forms and interactive PDF elements
- ❌ Heavily designed marketing PDFs with overlapping text and images
- ❌ Right-to-left or vertical text
- ❌ Mathematical equations (no LaTeX reconstruction)

### Table Detection
Works on simple grid-aligned tables where columns have consistent X positions. May fail on:
- Tables with merged cells
- Tables with invisible borders
- Tables with rotated text
- Multi-page tables (each page detected separately)

### OCR
- Tesseract.js provides decent OCR for printed text
- Quality degrades on: low-DPI scans (<200 DPI), handwriting, decorative fonts
- Non-English text may require additional language data
- Full OCR pipeline currently limited (pages need to be rendered as images first)

### Images
- Image extraction from PDFs works for embedded raster images
- SVG and vector graphics are not extracted
- Image format may not be preserved (raw pixel data)

## Markdown → PDF

### Playwright Pipeline
- Requires Chromium binary (~150 MB download on first run)
- Output may vary slightly across Playwright versions
- Remote images require network access during conversion
- Custom fonts require CSS `@font-face` declarations

### Pandoc Pipeline
- Requires Pandoc + LaTeX installed system-wide
- LaTeX distribution is large (~2 GB for full install)
- Some GFM features may render differently than expected

## Desktop App
- Bundle size is ~150 MB due to Electron + Chromium
- May not match native macOS vibrancy effects on all systems
- File associations not registered (manual open required)

## General
- Very large PDFs (500+ pages) may be slow to process
- Password-protected/encrypted PDFs are not supported
- PDF/A compliance not guaranteed for output
