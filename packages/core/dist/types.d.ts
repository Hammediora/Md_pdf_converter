/**
 * DocFlip Core — Shared Type Definitions
 */
export type Theme = 'light' | 'ink';
export type OcrMode = 'auto' | 'on' | 'off';
export type Pipeline = 'playwright' | 'pandoc' | 'auto';
export type PdfPipeline = 'native' | 'ocr' | 'auto';
export interface MdToPdfOptions {
    input: string;
    output?: string;
    theme?: Theme;
    pipeline?: Pipeline;
    isContent?: boolean;
    watch?: boolean;
}
export interface PdfToMdOptions {
    input: string;
    output?: string;
    assetsDir?: string;
    ocr?: OcrMode;
    pipeline?: PdfPipeline;
}
export interface ConversionResult {
    success: boolean;
    outputPath?: string;
    content?: string;
    warnings: string[];
    pipelineUsed: string;
    duration: number;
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
    level?: number;
    content: string;
    children?: StructuredBlock[];
    items?: string[];
    rows?: string[][];
    language?: string;
    ordered?: boolean;
}
//# sourceMappingURL=types.d.ts.map