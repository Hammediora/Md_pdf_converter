/**
 * DocFlip — Unit Tests: Theme System
 */

import { describe, it, expect } from 'vitest';
import { getThemeCSS, getHighlightTheme } from '../../packages/core/src/md-to-pdf/themes.js';

describe('getThemeCSS', () => {
    it('returns CSS string for light theme', () => {
        const css = getThemeCSS('light');
        expect(typeof css).toBe('string');
        expect(css.length).toBeGreaterThan(100);
        expect(css).toContain('font-family');
        expect(css).toContain('#ffffff'); // Light background
    });

    it('returns CSS string for ink theme', () => {
        const css = getThemeCSS('ink');
        expect(typeof css).toBe('string');
        expect(css).toContain('#0f172a'); // Dark background
    });

    it('defaults to light theme', () => {
        const defaultCSS = getThemeCSS();
        const lightCSS = getThemeCSS('light');
        expect(defaultCSS).toBe(lightCSS);
    });

    it('includes base typography rules', () => {
        const css = getThemeCSS('light');
        expect(css).toContain('Inter');
        expect(css).toContain('JetBrains Mono');
        expect(css).toContain('line-height');
    });

    it('includes print media queries', () => {
        const css = getThemeCSS('light');
        expect(css).toContain('@media print');
        expect(css).toContain('break-after: avoid');
    });
});

describe('getHighlightTheme', () => {
    it('returns github for light theme', () => {
        expect(getHighlightTheme('light')).toBe('github');
    });

    it('returns github-dark for ink theme', () => {
        expect(getHighlightTheme('ink')).toBe('github-dark');
    });
});
