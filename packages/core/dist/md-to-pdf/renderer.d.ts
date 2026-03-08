/**
 * DocFlip Core — Markdown Renderer
 * Converts Markdown to styled HTML using markdown-it + plugins + highlight.js
 */
import type { Theme } from '../types.js';
/**
 * Convert Markdown string to full HTML document with theme styling
 */
export declare function renderMarkdownToHtml(markdown: string, theme?: Theme): string;
/**
 * Convert Markdown to HTML body only (no wrapper document)
 */
export declare function renderMarkdownToBody(markdown: string): string;
//# sourceMappingURL=renderer.d.ts.map