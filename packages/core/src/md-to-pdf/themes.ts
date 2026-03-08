/**
 * DocFlip Core — Theme System
 * Light and Ink themes for PDF output
 */

import type { Theme } from '../types.js';

const baseCSS = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');

  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  html {
    font-size: 16px;
    line-height: 1.7;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  body {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    max-width: 100%;
    padding: 48px 56px;
    word-wrap: break-word;
    overflow-wrap: break-word;
  }

  h1, h2, h3, h4, h5, h6 {
    font-weight: 700;
    line-height: 1.3;
    margin-top: 1.8em;
    margin-bottom: 0.6em;
    letter-spacing: -0.01em;
  }

  h1 { font-size: 2em; margin-top: 0; }
  h2 { font-size: 1.5em; border-bottom: 1px solid; padding-bottom: 0.3em; }
  h3 { font-size: 1.25em; }
  h4 { font-size: 1.1em; }
  h5 { font-size: 1em; }
  h6 { font-size: 0.9em; text-transform: uppercase; letter-spacing: 0.05em; }

  p {
    margin-bottom: 1em;
  }

  a {
    text-decoration: none;
    border-bottom: 1px solid;
  }

  a:hover {
    opacity: 0.8;
  }

  ul, ol {
    margin-bottom: 1em;
    padding-left: 1.8em;
  }

  li {
    margin-bottom: 0.3em;
  }

  li > ul, li > ol {
    margin-top: 0.3em;
    margin-bottom: 0.3em;
  }

  blockquote {
    margin: 1em 0;
    padding: 0.5em 1em;
    border-left: 4px solid;
    border-radius: 0 4px 4px 0;
  }

  blockquote p:last-child {
    margin-bottom: 0;
  }

  code {
    font-family: 'JetBrains Mono', 'SF Mono', 'Fira Code', Consolas, monospace;
    font-size: 0.875em;
    padding: 0.15em 0.4em;
    border-radius: 4px;
  }

  pre {
    margin: 1.2em 0;
    padding: 1em 1.2em;
    border-radius: 8px;
    overflow-x: auto;
    line-height: 1.5;
  }

  pre code {
    padding: 0;
    background: none;
    font-size: 0.85em;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    margin: 1.2em 0;
    font-size: 0.9em;
  }

  th, td {
    padding: 0.6em 0.8em;
    text-align: left;
    border: 1px solid;
  }

  th {
    font-weight: 600;
    text-transform: uppercase;
    font-size: 0.8em;
    letter-spacing: 0.04em;
  }

  img {
    max-width: 100%;
    height: auto;
    border-radius: 6px;
    margin: 1em 0;
  }

  hr {
    border: none;
    height: 1px;
    margin: 2em 0;
  }

  .task-list-item {
    list-style: none;
    margin-left: -1.5em;
  }

  .task-list-item input {
    margin-right: 0.5em;
  }

  @media print {
    body {
      padding: 0;
    }

    h1, h2, h3, h4, h5, h6 {
      break-after: avoid;
    }

    pre, table, img {
      break-inside: avoid;
    }

    a[href]::after {
      content: none;
    }
  }
`;

const lightTheme = `
  body {
    color: #1a1a2e;
    background: #ffffff;
  }

  h2 {
    border-bottom-color: #e2e8f0;
  }

  a {
    color: #2563eb;
    border-bottom-color: #93c5fd;
  }

  blockquote {
    border-left-color: #3b82f6;
    background: #f0f7ff;
    color: #374151;
  }

  code {
    background: #f1f5f9;
    color: #e11d48;
  }

  pre {
    background: #1e293b;
    color: #e2e8f0;
  }

  th {
    background: #f8fafc;
  }

  th, td {
    border-color: #e2e8f0;
  }

  tr:nth-child(even) {
    background: #f8fafc;
  }

  hr {
    background: #e2e8f0;
  }
`;

const inkTheme = `
  body {
    color: #e2e8f0;
    background: #0f172a;
  }

  h1, h2, h3, h4, h5, h6 {
    color: #f1f5f9;
  }

  h2 {
    border-bottom-color: #334155;
  }

  a {
    color: #60a5fa;
    border-bottom-color: #1e40af;
  }

  blockquote {
    border-left-color: #6366f1;
    background: #1e1b4b;
    color: #c7d2fe;
  }

  code {
    background: #1e293b;
    color: #f472b6;
  }

  pre {
    background: #020617;
    color: #cbd5e1;
    border: 1px solid #1e293b;
  }

  th {
    background: #1e293b;
    color: #94a3b8;
  }

  th, td {
    border-color: #334155;
  }

  tr:nth-child(even) {
    background: rgba(30, 41, 59, 0.4);
  }

  hr {
    background: #334155;
  }
`;

const themeMap: Record<Theme, string> = {
    light: lightTheme,
    ink: inkTheme,
};

export function getThemeCSS(theme: Theme = 'light'): string {
    return baseCSS + themeMap[theme];
}

export function getHighlightTheme(theme: Theme = 'light'): string {
    // Return highlight.js theme name
    return theme === 'ink' ? 'github-dark' : 'github';
}
