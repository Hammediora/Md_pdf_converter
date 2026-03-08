/**
 * DocFlip Core — Markdown Renderer
 * Converts Markdown to styled HTML using markdown-it + plugins + highlight.js
 */

import MarkdownIt from 'markdown-it';
import hljs from 'highlight.js';
import { getThemeCSS, getHighlightTheme } from './themes.js';
import type { Theme } from '../types.js';

function createMarkdownIt(): MarkdownIt {
    return new MarkdownIt({
        html: true,
        linkify: true,
        typographer: true,
        highlight(str: string, lang: string): string {
            if (lang && hljs.getLanguage(lang)) {
                try {
                    const highlighted = hljs.highlight(str, { language: lang, ignoreIllegals: true });
                    return `<pre class="hljs"><code class="language-${lang}">${highlighted.value}</code></pre>`;
                } catch {
                    // Fall through to default
                }
            }
            const escaped = str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
            return `<pre class="hljs"><code>${escaped}</code></pre>`;
        },
    });
}

// GFM table support is built into markdown-it
// Enable task lists manually
function enableTaskLists(md: MarkdownIt): void {
    md.core.ruler.after('inline', 'task-lists', (state) => {
        const tokens = state.tokens;
        for (let i = 0; i < tokens.length; i++) {
            if (tokens[i].type !== 'inline') continue;
            const content = tokens[i].content;
            if (!content) continue;

            // Check for [ ] or [x] at the start
            const checkboxMatch = content.match(/^\[([ xX])\]\s*/);
            if (checkboxMatch) {
                const checked = checkboxMatch[1].toLowerCase() === 'x';
                tokens[i].content = content.slice(checkboxMatch[0].length);

                // Find the parent list item and mark it
                for (let j = i - 1; j >= 0; j--) {
                    if (tokens[j].type === 'list_item_open') {
                        tokens[j].attrSet('class', 'task-list-item');
                        // Insert checkbox token
                        const checkboxToken = new state.Token('html_inline', '', 0);
                        checkboxToken.content = `<input type="checkbox" ${checked ? 'checked' : ''} disabled> `;
                        tokens[i].children?.unshift(checkboxToken);
                        break;
                    }
                }
            }
        }
    });
}

/**
 * Convert Markdown string to full HTML document with theme styling
 */
export function renderMarkdownToHtml(
    markdown: string,
    theme: Theme = 'light'
): string {
    const md = createMarkdownIt();
    enableTaskLists(md);

    const bodyHtml = md.render(markdown);
    const themeCSS = getThemeCSS(theme);
    const highlightThemeName = getHighlightTheme(theme);

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>DocFlip Output</title>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/${highlightThemeName}.min.css">
  <style>
    ${themeCSS}
  </style>
</head>
<body>
  ${bodyHtml}
</body>
</html>`;
}

/**
 * Convert Markdown to HTML body only (no wrapper document)
 */
export function renderMarkdownToBody(markdown: string): string {
    const md = createMarkdownIt();
    enableTaskLists(md);
    return md.render(markdown);
}
