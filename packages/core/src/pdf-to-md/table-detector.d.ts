/**
 * DocFlip Core — Table Detector
 * Best-effort table detection from grid-aligned text items
 */
import type { TextItem, StructuredBlock } from '../types.js';
/**
 * Attempt to detect tables from text items on a single page.
 * Works by finding grid-aligned text clusters.
 *
 * Returns table blocks with rows/columns, or empty array if no tables found.
 */
export declare function detectTables(items: TextItem[], pageNumber: number): StructuredBlock[];
//# sourceMappingURL=table-detector.d.ts.map