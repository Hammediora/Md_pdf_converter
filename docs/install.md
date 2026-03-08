# Installation Guide

## Prerequisites

- **Node.js** ≥ 18.0.0
- **npm** ≥ 9.0.0

## Quick Install

```bash
# Clone the repository
git clone https://github.com/docflip/docflip.git
cd docflip

# Install all dependencies
npm install

# Install Playwright's Chromium browser (required for MD→PDF)
npx playwright install chromium

# Build all packages
npm run build
```

## Platform-Specific Notes

### macOS

```bash
# Pandoc (optional, for LaTeX PDF pipeline)
brew install pandoc

# For full Pandoc+LaTeX support
brew install --cask mactex-no-gui

# Tesseract (optional, for OCR — or use tesseract.js which is npm-bundled)
brew install tesseract
```

### Windows

```powershell
# Pandoc (optional)
winget install --id JohnMacFarlane.Pandoc

# Or download from: https://pandoc.org/installing.html

# Tesseract (optional)
# Download from: https://github.com/UB-Mannheim/tesseract/wiki
```

### Linux (Ubuntu/Debian)

```bash
# Pandoc (optional)
sudo apt-get install pandoc

# For LaTeX support
sudo apt-get install texlive-xetex

# Tesseract (optional)
sudo apt-get install tesseract-ocr
```

## Verify Installation

```bash
# Check all system dependencies
npx docflip doctor
```

This will report:
- ✓/✗ Playwright (Chromium) — required for MD→PDF
- ✓/✗ Pandoc — optional for LaTeX pipeline
- ✓/✗ Tesseract OCR — optional for scanned PDFs

## Running the CLI

```bash
# After building, use the CLI directly:
node apps/cli/bin/docflip.js md2pdf examples/sample.md -o output.pdf
node apps/cli/bin/docflip.js pdf2md document.pdf -o output.md

# Or link it globally:
npm link --workspace=apps/cli
docflip md2pdf examples/sample.md -o output.pdf
```

## Running the Desktop App

```bash
# Development mode
npm run dev:desktop

# This will:
# 1. Build the TypeScript
# 2. Launch Electron
```

## Running Tests

```bash
# All tests
npm test

# Watch mode
npx vitest --watch
```
