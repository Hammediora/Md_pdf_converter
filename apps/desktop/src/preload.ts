/**
 * DocFlip Desktop — Preload Script
 * Exposes safe IPC API to renderer via contextBridge
 */

import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('docflip', {
    // Conversion
    convertMdToPdf: (options: any) =>
        ipcRenderer.invoke('convert-md-to-pdf', options),
    convertPdfToMd: (options: any) =>
        ipcRenderer.invoke('convert-pdf-to-md', options),
    renderMarkdown: (markdown: string, theme: string) =>
        ipcRenderer.invoke('render-markdown', markdown, theme),
    detectCapabilities: () => ipcRenderer.invoke('detect-capabilities'),

    // File operations
    openFileDialog: () => ipcRenderer.invoke('open-file-dialog'),
    saveFileDialog: (defaultName: string) =>
        ipcRenderer.invoke('save-file-dialog', defaultName),
    readFile: (filePath: string) => ipcRenderer.invoke('read-file', filePath),

    // Event listeners
    onFileOpened: (callback: (filePath: string) => void) =>
        ipcRenderer.on('file-opened', (_e, path) => callback(path)),
    onExportFile: (callback: () => void) =>
        ipcRenderer.on('export-file', () => callback()),
    onToggleSettings: (callback: () => void) =>
        ipcRenderer.on('toggle-settings', () => callback()),
});
