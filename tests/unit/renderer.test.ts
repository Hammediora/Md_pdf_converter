/**
 * DocFlip — Unit Tests: Markdown Renderer
 */

import { describe, it, expect } from 'vitest';
import { renderMarkdownToHtml, renderMarkdownToBody } from '../../packages/core/src/md-to-pdf/renderer.js';

describe('renderMarkdownToBody', () => {
    it('renders headings correctly', () => {
        const html = renderMarkdownToBody('# Hello World');
        expect(html).toContain('<h1>Hello World</h1>');
    });

    it('renders multiple heading levels', () => {
        const md = '# H1\n## H2\n### H3\n#### H4\n##### H5\n###### H6';
        const html = renderMarkdownToBody(md);
        expect(html).toContain('<h1>H1</h1>');
        expect(html).toContain('<h2>H2</h2>');
        expect(html).toContain('<h3>H3</h3>');
        expect(html).toContain('<h4>H4</h4>');
        expect(html).toContain('<h5>H5</h5>');
        expect(html).toContain('<h6>H6</h6>');
    });

    it('renders bold and italic text', () => {
        const html = renderMarkdownToBody('**bold** and *italic*');
        expect(html).toContain('<strong>bold</strong>');
        expect(html).toContain('<em>italic</em>');
    });

    it('renders inline code', () => {
        const html = renderMarkdownToBody('Use `console.log()` for debugging');
        expect(html).toContain('<code>console.log()</code>');
    });

    it('renders code blocks with syntax highlighting', () => {
        const md = '```javascript\nconst x = 42;\n```';
        const html = renderMarkdownToBody(md);
        expect(html).toContain('class="hljs"');
        expect(html).toContain('language-javascript');
    });

    it('renders code blocks without language', () => {
        const md = '```\nplain code\n```';
        const html = renderMarkdownToBody(md);
        expect(html).toContain('<pre');
        expect(html).toContain('plain code');
    });

    it('renders unordered lists', () => {
        const md = '- Item 1\n- Item 2\n- Item 3';
        const html = renderMarkdownToBody(md);
        expect(html).toContain('<ul>');
        expect(html).toContain('<li>Item 1</li>');
        expect(html).toContain('<li>Item 2</li>');
    });

    it('renders ordered lists', () => {
        const md = '1. First\n2. Second\n3. Third';
        const html = renderMarkdownToBody(md);
        expect(html).toContain('<ol>');
        expect(html).toContain('<li>First</li>');
    });

    it('renders tables', () => {
        const md = '| Name | Age |\n|------|-----|\n| Alice | 30 |\n| Bob | 25 |';
        const html = renderMarkdownToBody(md);
        expect(html).toContain('<table>');
        expect(html).toContain('<th>Name</th>');
        expect(html).toContain('<td>Alice</td>');
    });

    it('renders blockquotes', () => {
        const md = '> This is a quote';
        const html = renderMarkdownToBody(md);
        expect(html).toContain('<blockquote>');
        expect(html).toContain('This is a quote');
    });

    it('renders links', () => {
        const md = '[GitHub](https://github.com)';
        const html = renderMarkdownToBody(md);
        expect(html).toContain('href="https://github.com"');
        expect(html).toContain('>GitHub</a>');
    });

    it('renders horizontal rules', () => {
        const md = '---';
        const html = renderMarkdownToBody(md);
        expect(html).toContain('<hr>');
    });
});

describe('renderMarkdownToHtml', () => {
    it('wraps content in full HTML document', () => {
        const html = renderMarkdownToHtml('# Test', 'light');
        expect(html).toContain('<!DOCTYPE html>');
        expect(html).toContain('<html');
        expect(html).toContain('<head>');
        expect(html).toContain('<body>');
        expect(html).toContain('</html>');
    });

    it('includes theme CSS', () => {
        const light = renderMarkdownToHtml('# Test', 'light');
        expect(light).toContain('color: #1a1a2e');  // Light theme body color

        const ink = renderMarkdownToHtml('# Test', 'ink');
        expect(ink).toContain('background: #0f172a');  // Ink theme background
    });

    it('includes highlight.js stylesheet', () => {
        const html = renderMarkdownToHtml('# Test', 'light');
        expect(html).toContain('highlight.js');
    });
});
