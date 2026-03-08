/**
 * DocFlip Core — Structure Inference
 * Converts raw text items into structured blocks (headings, paragraphs, lists, code, etc.)
 */
import type { TextItem, StructuredBlock } from '../types.js';
/**
 * Infer structure from grouped lines
 */
export declare function inferStructure(items: TextItem[]): StructuredBlock[];
/**
 * Convert structured blocks to Markdown text
 */
export declare function blocksToMarkdown(blocks: StructuredBlock[]): string;
//# sourceMappingURL=structure.d.ts.map