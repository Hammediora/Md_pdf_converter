/**
 * DocFlip — Unit Tests: Structure Inference
 */

import { describe, it, expect } from 'vitest';
import { inferStructure, blocksToMarkdown } from '../../packages/core/src/pdf-to-md/structure.js';
import type { TextItem } from '../../packages/core/src/types.js';

function makeItem(overrides: Partial<TextItem>): TextItem {
    return {
        text: '',
        x: 72,
        y: 700,
        width: 100,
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

describe('inferStructure', () => {
    it('detects headings by larger font size + bold', () => {
        const items: TextItem[] = [
            makeItem({ text: 'Main Title', fontSize: 24, isBold: true, y: 700 }),
            makeItem({ text: 'Body paragraph text here.', fontSize: 12, y: 660 }),
            makeItem({ text: 'Another body line.', fontSize: 12, y: 645 }),
            makeItem({ text: 'Third body line.', fontSize: 12, y: 630 }),
        ];

        const blocks = inferStructure(items);
        expect(blocks.length).toBeGreaterThanOrEqual(2);
        expect(blocks[0].type).toBe('heading');
        expect(blocks[0].content).toBe('Main Title');
        expect(blocks[0].level).toBe(1);
    });

    it('detects different heading levels by font size ratio', () => {
        const items: TextItem[] = [
            makeItem({ text: 'H1 Title', fontSize: 28, isBold: true, y: 750 }),
            makeItem({ text: 'H2 Title', fontSize: 20, isBold: true, y: 700 }),
            makeItem({ text: 'Body text.', fontSize: 12, y: 660 }),
            makeItem({ text: 'Another body line.', fontSize: 12, y: 645 }),
        ];

        const blocks = inferStructure(items);
        const headings = blocks.filter(b => b.type === 'heading');
        expect(headings.length).toBe(2);
        expect(headings[0].level).toBeLessThan(headings[1].level!);
    });

    it('detects paragraphs', () => {
        const items: TextItem[] = [
            makeItem({ text: 'First sentence.', y: 700 }),
            makeItem({ text: 'Second sentence.', y: 685 }),
        ];

        const blocks = inferStructure(items);
        expect(blocks.some(b => b.type === 'paragraph')).toBe(true);
    });

    it('detects unordered list items', () => {
        const items: TextItem[] = [
            makeItem({ text: '• First item', y: 700 }),
            makeItem({ text: '• Second item', y: 685 }),
            makeItem({ text: '• Third item', y: 670 }),
        ];

        const blocks = inferStructure(items);
        const list = blocks.find(b => b.type === 'list');
        expect(list).toBeDefined();
        expect(list!.ordered).toBe(false);
        expect(list!.items?.length).toBe(3);
    });

    it('detects ordered list items', () => {
        const items: TextItem[] = [
            makeItem({ text: '1. First', y: 700 }),
            makeItem({ text: '2. Second', y: 685 }),
            makeItem({ text: '3. Third', y: 670 }),
        ];

        const blocks = inferStructure(items);
        const list = blocks.find(b => b.type === 'list');
        expect(list).toBeDefined();
        expect(list!.ordered).toBe(true);
    });

    it('detects monospace code blocks', () => {
        const items: TextItem[] = [
            makeItem({ text: 'const x = 42;', isMonospace: true, y: 700, fontName: 'Courier' }),
            makeItem({ text: 'console.log(x);', isMonospace: true, y: 685, fontName: 'Courier' }),
        ];

        const blocks = inferStructure(items);
        const code = blocks.find(b => b.type === 'code');
        expect(code).toBeDefined();
        expect(code!.content).toContain('const x = 42;');
    });

    it('returns empty array for empty input', () => {
        expect(inferStructure([])).toEqual([]);
    });
});

describe('blocksToMarkdown', () => {
    it('converts heading blocks to markdown', () => {
        const md = blocksToMarkdown([
            { type: 'heading', level: 1, content: 'Title' },
            { type: 'heading', level: 2, content: 'Subtitle' },
        ]);
        expect(md).toContain('# Title');
        expect(md).toContain('## Subtitle');
    });

    it('converts paragraph blocks to markdown', () => {
        const md = blocksToMarkdown([
            { type: 'paragraph', content: 'Hello world.' },
        ]);
        expect(md).toContain('Hello world.');
    });

    it('converts list blocks to markdown', () => {
        const md = blocksToMarkdown([
            { type: 'list', content: '', items: ['A', 'B', 'C'], ordered: false },
        ]);
        expect(md).toContain('- A');
        expect(md).toContain('- B');
        expect(md).toContain('- C');
    });

    it('converts ordered list blocks to markdown', () => {
        const md = blocksToMarkdown([
            { type: 'list', content: '', items: ['One', 'Two'], ordered: true },
        ]);
        expect(md).toContain('1. One');
        expect(md).toContain('2. Two');
    });

    it('converts code blocks to markdown', () => {
        const md = blocksToMarkdown([
            { type: 'code', content: 'const x = 1;', language: 'javascript' },
        ]);
        expect(md).toContain('```javascript');
        expect(md).toContain('const x = 1;');
        expect(md).toContain('```');
    });

    it('converts table blocks to markdown', () => {
        const md = blocksToMarkdown([
            { type: 'table', content: '', rows: [['Name', 'Age'], ['Alice', '30']] },
        ]);
        expect(md).toContain('| Name | Age |');
        expect(md).toContain('| --- | --- |');
        expect(md).toContain('| Alice | 30 |');
    });

    it('converts horizontal rule blocks', () => {
        const md = blocksToMarkdown([{ type: 'hr', content: '' }]);
        expect(md).toContain('---');
    });
});
