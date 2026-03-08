/**
 * DocFlip Core — Shared Type Definitions
 */

export type Theme = 'light' | 'ink';
export type OcrMode = 'auto' | 'on' | 'off';
export type Pipeline = 'playwright' | 'pandoc' | 'auto';
export type PdfPipeline = 'native' | 'ocr' | 'auto';

export interface MdToPdfOptions {
    input: string;           // File path or Markdown string
    output?: string;         // Output PDF path
    theme?: Theme;           // Default: 'light'
    pipeline?: Pipeline;     // Default: 'auto'
    isContent?: boolean;     // If true, `input` is raw MD content, not a file path
    watch?: boolean;         // Watch for changes
}

export interface PdfToMdOptions {
    input: string;           // PDF file path
    output?: string;         // Output MD path
    assetsDir?: string;      // Directory for extracted images
    ocr?: OcrMode;           // Default: 'auto'
    pipeline?: PdfPipeline;  // Default: 'auto'
}

export interface ConversionResult {
    success: boolean;
    outputPath?: string;
    content?: string;        // The output content (MD string or PDF buffer path)
    warnings: string[];
    pipelineUsed: string;
    duration: number;        // ms
}

export interface Capability {
    name: string;
    available: boolean;
    version?: string;
    path?: string;
}

export interface Capabilities {
    playwright: Capability;
    pandoc: Capability;
    tesseract: Capability;
    summary: string;
}

export interface TextItem {
    text: string;
    x: number;
    y: number;
    width: number;
    height: number;
    fontSize: number;
    fontName: string;
    isBold: boolean;
    isItalic: boolean;
    isMonospace: boolean;
    pageNumber: number;
}

export interface StructuredBlock {
    type: 'heading' | 'paragraph' | 'list' | 'code' | 'table' | 'blockquote' | 'image' | 'hr';
    level?: number;          // For headings (1-6)
    content: string;
    children?: StructuredBlock[];
    items?: string[];        // For lists
    rows?: string[][];       // For tables
    language?: string;       // For code blocks
    ordered?: boolean;       // For lists
}
