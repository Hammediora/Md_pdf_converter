/**
 * DocFlip Core — Table Detector
 * Best-effort table detection from grid-aligned text items
 */

import type { TextItem, StructuredBlock } from '../types.js';

interface Column {
    xMin: number;
    xMax: number;
    center: number;
}

/**
 * Attempt to detect tables from text items on a single page.
 * Works by finding grid-aligned text clusters.
 *
 * Returns table blocks with rows/columns, or empty array if no tables found.
 */
export function detectTables(items: TextItem[], pageNumber: number): StructuredBlock[] {
    const pageItems = items.filter((it) => it.pageNumber === pageNumber);
    if (pageItems.length < 4) return [];

    const tables: StructuredBlock[] = [];

    // Group items by approximate Y position (rows)
    const yTolerance = 3;
    const rows = new Map<number, TextItem[]>();

    for (const item of pageItems) {
        const roundedY = Math.round(item.y / yTolerance) * yTolerance;
        if (!rows.has(roundedY)) {
            rows.set(roundedY, []);
        }
        rows.get(roundedY)!.push(item);
    }

    // Sort rows by Y (descending — PDF coordinates)
    const sortedRows = [...rows.entries()]
        .sort(([a], [b]) => b - a)
        .map(([, items]) => items.sort((a, b) => a.x - b.x));

    // Detect columns: find X positions that many rows share
    const xPositions: number[] = [];
    for (const row of sortedRows) {
        for (const item of row) {
            xPositions.push(Math.round(item.x / 5) * 5);
        }
    }

    // Count X position frequencies
    const xFreq = new Map<number, number>();
    for (const x of xPositions) {
        xFreq.set(x, (xFreq.get(x) || 0) + 1);
    }

    // Find column positions (X positions that appear in many rows)
    const minRowsForColumn = Math.max(3, sortedRows.length * 0.3);
    const columnXs = [...xFreq.entries()]
        .filter(([, count]) => count >= minRowsForColumn)
        .map(([x]) => x)
        .sort((a, b) => a - b);

    // Need at least 2 columns for a table
    if (columnXs.length < 2) return [];

    // Merge close column positions
    const columns: Column[] = [];
    let currentCol = { xMin: columnXs[0], xMax: columnXs[0], center: columnXs[0] };

    for (let i = 1; i < columnXs.length; i++) {
        if (columnXs[i] - currentCol.xMax < 30) {
            currentCol.xMax = columnXs[i];
            currentCol.center = (currentCol.xMin + currentCol.xMax) / 2;
        } else {
            columns.push({ ...currentCol });
            currentCol = { xMin: columnXs[i], xMax: columnXs[i], center: columnXs[i] };
        }
    }
    columns.push(currentCol);

    if (columns.length < 2) return [];

    // Build table: assign items to columns for each row
    const tableRows: string[][] = [];
    let consecutiveTableRows = 0;
    let tableStartIdx = -1;

    for (let rowIdx = 0; rowIdx < sortedRows.length; rowIdx++) {
        const row = sortedRows[rowIdx];
        const cellValues: string[] = new Array(columns.length).fill('');

        for (const item of row) {
            // Find closest column
            let bestCol = 0;
            let bestDist = Infinity;
            for (let c = 0; c < columns.length; c++) {
                const dist = Math.abs(item.x - columns[c].center);
                if (dist < bestDist) {
                    bestDist = dist;
                    bestCol = c;
                }
            }

            // Only assign if within reasonable distance
            if (bestDist < 80) {
                cellValues[bestCol] = (cellValues[bestCol] + ' ' + item.text).trim();
            }
        }

        // Check if this row actually uses multiple columns
        const filledCols = cellValues.filter((v) => v !== '').length;
        if (filledCols >= 2) {
            if (tableStartIdx === -1) tableStartIdx = rowIdx;
            consecutiveTableRows++;
        } else {
            // End of potential table
            if (consecutiveTableRows >= 3 && tableStartIdx >= 0) {
                const tRows: string[][] = [];
                for (let r = tableStartIdx; r < tableStartIdx + consecutiveTableRows; r++) {
                    const rItems = sortedRows[r];
                    const cells: string[] = new Array(columns.length).fill('');
                    for (const item of rItems) {
                        let bestCol = 0;
                        let bestDist = Infinity;
                        for (let c = 0; c < columns.length; c++) {
                            const dist = Math.abs(item.x - columns[c].center);
                            if (dist < bestDist) {
                                bestDist = dist;
                                bestCol = c;
                            }
                        }
                        if (bestDist < 80) {
                            cells[bestCol] = (cells[bestCol] + ' ' + item.text).trim();
                        }
                    }
                    tRows.push(cells);
                }

                tables.push({
                    type: 'table',
                    content: '',
                    rows: tRows,
                });
            }

            consecutiveTableRows = 0;
            tableStartIdx = -1;
        }
    }

    // Handle table at end of page
    if (consecutiveTableRows >= 3 && tableStartIdx >= 0) {
        const tRows: string[][] = [];
        for (let r = tableStartIdx; r < tableStartIdx + consecutiveTableRows; r++) {
            const rItems = sortedRows[r];
            const cells: string[] = new Array(columns.length).fill('');
            for (const item of rItems) {
                let bestCol = 0;
                let bestDist = Infinity;
                for (let c = 0; c < columns.length; c++) {
                    const dist = Math.abs(item.x - columns[c].center);
                    if (dist < bestDist) {
                        bestDist = dist;
                        bestCol = c;
                    }
                }
                if (bestDist < 80) {
                    cells[bestCol] = (cells[bestCol] + ' ' + item.text).trim();
                }
            }
            tRows.push(cells);
        }

        tables.push({
            type: 'table',
            content: '',
            rows: tRows,
        });
    }

    return tables;
}
