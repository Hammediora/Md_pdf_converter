/**
 * DocFlip — Unit Tests: Table Detector
 */

import { describe, it, expect } from 'vitest';
import { detectTables } from '../../packages/core/src/pdf-to-md/table-detector.js';
import type { TextItem } from '../../packages/core/src/types.js';

function makeItem(overrides: Partial<TextItem>): TextItem {
    return {
        text: '',
        x: 72,
        y: 700,
        width: 50,
        height: 12,
        fontSize: 12,
        fontName: 'Helvetica',
        isBold: false,
        isItalic: false,
        isMonospace: false,
        pageNumber: 1,
        ...overrides,
    };
}

describe('detectTables', () => {
    it('detects a simple 3-column table', () => {
        // Simulate a table with 3 columns and 4 rows
        const items: TextItem[] = [];
        const colXs = [72, 200, 350];
        const rowYs = [700, 688, 676, 664];

        for (const y of rowYs) {
            for (let c = 0; c < colXs.length; c++) {
                items.push(makeItem({
                    text: `Cell-${rowYs.indexOf(y)}-${c}`,
                    x: colXs[c],
                    y: y,
                }));
            }
        }

        const tables = detectTables(items, 1);
        expect(tables.length).toBeGreaterThanOrEqual(1);
        if (tables.length > 0) {
            expect(tables[0].type).toBe('table');
            expect(tables[0].rows).toBeDefined();
            expect(tables[0].rows!.length).toBeGreaterThanOrEqual(3);
        }
    });

    it('returns empty array for fewer than 4 items', () => {
        const items = [
            makeItem({ text: 'A', x: 72, y: 700 }),
            makeItem({ text: 'B', x: 200, y: 700 }),
        ];
        expect(detectTables(items, 1)).toEqual([]);
    });

    it('returns empty array for non-grid text', () => {
        // Random positions that don't form a grid
        const items: TextItem[] = [
            makeItem({ text: 'Sentence one.', x: 72, y: 700 }),
            makeItem({ text: 'Sentence two.', x: 72, y: 685 }),
            makeItem({ text: 'Sentence three.', x: 72, y: 670 }),
            makeItem({ text: 'Sentence four.', x: 72, y: 655 }),
        ];
        const tables = detectTables(items, 1);
        expect(tables).toEqual([]);
    });

    it('filters by page number', () => {
        const items: TextItem[] = [
            makeItem({ text: 'A', x: 72, y: 700, pageNumber: 1 }),
            makeItem({ text: 'B', x: 200, y: 700, pageNumber: 2 }),
        ];
        expect(detectTables(items, 1).length).toBe(0);
        expect(detectTables(items, 2).length).toBe(0);
    });
});
