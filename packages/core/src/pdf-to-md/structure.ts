/**
 * DocFlip Core — Structure Inference
 * Converts raw text items into structured blocks (headings, paragraphs, lists, code, etc.)
 */

import type { TextItem, StructuredBlock } from '../types.js';

interface LineGroup {
    items: TextItem[];
    y: number;
    pageNumber: number;
    avgFontSize: number;
    isBold: boolean;
    isMonospace: boolean;
    text: string;
    x: number;
}

/**
 * Group text items into lines based on Y-position proximity
 */
function groupIntoLines(items: TextItem[]): LineGroup[] {
    if (items.length === 0) return [];

    // Sort by page, then by Y (descending — PDF coords), then by X
    const sorted = [...items].sort((a, b) => {
        if (a.pageNumber !== b.pageNumber) return a.pageNumber - b.pageNumber;
        if (Math.abs(a.y - b.y) > 3) return b.y - a.y; // Higher Y = higher on page
        return a.x - b.x;
    });

    const lines: LineGroup[] = [];
    let currentLine: TextItem[] = [sorted[0]];

    for (let i = 1; i < sorted.length; i++) {
        const item = sorted[i];
        const prev = sorted[i - 1];

        // Same line if same page and Y distance is small (within ~60% of font height)
        const yThreshold = Math.max(prev.fontSize, item.fontSize) * 0.6;
        const sameLine =
            item.pageNumber === prev.pageNumber &&
            Math.abs(item.y - prev.y) < yThreshold;

        if (sameLine) {
            currentLine.push(item);
        } else {
            lines.push(buildLineGroup(currentLine));
            currentLine = [item];
        }
    }

    if (currentLine.length > 0) {
        lines.push(buildLineGroup(currentLine));
    }

    return lines;
}

function buildLineGroup(items: TextItem[]): LineGroup {
    const sorted = [...items].sort((a, b) => a.x - b.x);
    const text = sorted.map((it) => it.text).join('');
    const avgFontSize =
        items.reduce((sum, it) => sum + it.fontSize, 0) / items.length;

    return {
        items: sorted,
        y: items[0].y,
        pageNumber: items[0].pageNumber,
        avgFontSize: Math.round(avgFontSize * 100) / 100,
        isBold: items.every((it) => it.isBold) || items.filter((it) => it.isBold).length > items.length * 0.6,
        isMonospace: items.every((it) => it.isMonospace) || items.filter((it) => it.isMonospace).length > items.length * 0.6,
        text: text.trim(),
        x: sorted[0].x,
    };
}

/**
 * Determine the "body" font size = most common font size in the document
 */
function getBodyFontSize(lines: LineGroup[]): number {
    const fontSizeCounts = new Map<number, number>();
    for (const line of lines) {
        const rounded = Math.round(line.avgFontSize);
        fontSizeCounts.set(rounded, (fontSizeCounts.get(rounded) || 0) + 1);
    }

    let maxCount = 0;
    let bodySize = 12;
    for (const [size, count] of fontSizeCounts) {
        if (count > maxCount) {
            maxCount = count;
            bodySize = size;
        }
    }
    return bodySize;
}

/**
 * Detect heading level based on font size relative to body size
 */
function detectHeadingLevel(fontSize: number, bodySize: number): number | null {
    const ratio = fontSize / bodySize;
    if (ratio >= 2.0) return 1;
    if (ratio >= 1.6) return 2;
    if (ratio >= 1.3) return 3;
    if (ratio >= 1.15) return 4;
    if (ratio >= 1.05 && fontSize > bodySize) return 5;
    return null;
}

/**
 * Detect if a line is a list item
 */
function detectListPattern(text: string): {
    isListItem: boolean;
    ordered: boolean;
    content: string;
    indent: number;
} | null {
    // Unordered list patterns
    const unorderedMatch = text.match(/^(\s*)[•●○◦‣\-\*]\s+(.+)/);
    if (unorderedMatch) {
        return {
            isListItem: true,
            ordered: false,
            content: unorderedMatch[2],
            indent: unorderedMatch[1].length,
        };
    }

    // Ordered list patterns
    const orderedMatch = text.match(/^(\s*)\d+[\.\)]\s+(.+)/);
    if (orderedMatch) {
        return {
            isListItem: true,
            ordered: true,
            content: orderedMatch[2],
            indent: orderedMatch[1].length,
        };
    }

    return null;
}

/**
 * Infer structure from grouped lines
 */
export function inferStructure(items: TextItem[]): StructuredBlock[] {
    const lines = groupIntoLines(items);
    if (lines.length === 0) return [];

    const bodyFontSize = getBodyFontSize(lines);
    const blocks: StructuredBlock[] = [];

    let i = 0;
    while (i < lines.length) {
        const line = lines[i];
        const text = line.text;

        // Skip empty lines
        if (!text) {
            i++;
            continue;
        }

        // --- Heading detection ---
        const headingLevel = detectHeadingLevel(line.avgFontSize, bodyFontSize);
        if (headingLevel && line.isBold && text.length < 200) {
            blocks.push({
                type: 'heading',
                level: headingLevel,
                content: text,
            });
            i++;
            continue;
        }

        // Bold text larger than body that's short = heading
        if (line.isBold && line.avgFontSize > bodyFontSize && text.length < 200) {
            const level = detectHeadingLevel(line.avgFontSize, bodyFontSize) ?? 3;
            blocks.push({
                type: 'heading',
                level,
                content: text,
            });
            i++;
            continue;
        }

        // --- Code block detection (monospace) ---
        if (line.isMonospace) {
            const codeLines: string[] = [text];
            let j = i + 1;
            while (j < lines.length && lines[j].isMonospace) {
                codeLines.push(lines[j].text);
                j++;
            }
            blocks.push({
                type: 'code',
                content: codeLines.join('\n'),
            });
            i = j;
            continue;
        }

        // --- List detection ---
        const listInfo = detectListPattern(text);
        if (listInfo) {
            const listItems: string[] = [listInfo.content];
            const ordered = listInfo.ordered;
            let j = i + 1;
            while (j < lines.length) {
                const nextList = detectListPattern(lines[j].text);
                if (nextList && nextList.ordered === ordered) {
                    listItems.push(nextList.content);
                    j++;
                } else {
                    break;
                }
            }
            blocks.push({
                type: 'list',
                content: listItems.join('\n'),
                items: listItems,
                ordered,
            });
            i = j;
            continue;
        }

        // --- Horizontal rule detection ---
        if (/^[\-_=\*]{3,}\s*$/.test(text)) {
            blocks.push({ type: 'hr', content: '' });
            i++;
            continue;
        }

        // --- Default: paragraph ---
        // Merge consecutive paragraph-like lines
        const paragraphLines: string[] = [text];
        let j = i + 1;
        while (j < lines.length) {
            const nextLine = lines[j];
            if (!nextLine.text) break;

            // Break on heading, code, list, or large Y gap
            const headingCheck = detectHeadingLevel(nextLine.avgFontSize, bodyFontSize);
            if (headingCheck && nextLine.isBold) break;
            if (nextLine.isMonospace) break;
            if (detectListPattern(nextLine.text)) break;

            // Break on page change
            if (nextLine.pageNumber !== line.pageNumber) break;

            // Break on large vertical gap (more than ~1.5 line heights)
            const yGap = Math.abs(lines[j - 1].y - nextLine.y);
            if (yGap > bodyFontSize * 2.5) break;

            paragraphLines.push(nextLine.text);
            j++;
        }

        blocks.push({
            type: 'paragraph',
            content: paragraphLines.join(' '),
        });
        i = j;
    }

    return blocks;
}

/**
 * Convert structured blocks to Markdown text
 */
export function blocksToMarkdown(blocks: StructuredBlock[]): string {
    const lines: string[] = [];

    for (const block of blocks) {
        switch (block.type) {
            case 'heading':
                lines.push(`${'#'.repeat(block.level || 1)} ${block.content}`);
                lines.push('');
                break;

            case 'paragraph':
                lines.push(block.content);
                lines.push('');
                break;

            case 'list':
                if (block.items) {
                    block.items.forEach((item, idx) => {
                        const prefix = block.ordered ? `${idx + 1}. ` : '- ';
                        lines.push(`${prefix}${item}`);
                    });
                }
                lines.push('');
                break;

            case 'code':
                lines.push('```' + (block.language || ''));
                lines.push(block.content);
                lines.push('```');
                lines.push('');
                break;

            case 'table':
                if (block.rows && block.rows.length > 0) {
                    // First row as header
                    const header = block.rows[0];
                    lines.push('| ' + header.join(' | ') + ' |');
                    lines.push('| ' + header.map(() => '---').join(' | ') + ' |');
                    for (let r = 1; r < block.rows.length; r++) {
                        lines.push('| ' + block.rows[r].join(' | ') + ' |');
                    }
                }
                lines.push('');
                break;

            case 'blockquote':
                const quoteLines = block.content.split('\n');
                for (const ql of quoteLines) {
                    lines.push(`> ${ql}`);
                }
                lines.push('');
                break;

            case 'image':
                lines.push(`![image](${block.content})`);
                lines.push('');
                break;

            case 'hr':
                lines.push('---');
                lines.push('');
                break;
        }
    }

    return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
}
