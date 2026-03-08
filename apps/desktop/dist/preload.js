/**
 * DocFlip Desktop — Preload Script
 * Exposes safe IPC API to renderer via contextBridge
 */
import { contextBridge, ipcRenderer } from 'electron';
contextBridge.exposeInMainWorld('docflip', {
    // Conversion
    convertMdToPdf: (options) => ipcRenderer.invoke('convert-md-to-pdf', options),
    convertPdfToMd: (options) => ipcRenderer.invoke('convert-pdf-to-md', options),
    renderMarkdown: (markdown, theme) => ipcRenderer.invoke('render-markdown', markdown, theme),
    detectCapabilities: () => ipcRenderer.invoke('detect-capabilities'),
    // File operations
    openFileDialog: () => ipcRenderer.invoke('open-file-dialog'),
    saveFileDialog: (defaultName) => ipcRenderer.invoke('save-file-dialog', defaultName),
    readFile: (filePath) => ipcRenderer.invoke('read-file', filePath),
    // Event listeners
    onFileOpened: (callback) => ipcRenderer.on('file-opened', (_e, path) => callback(path)),
    onExportFile: (callback) => ipcRenderer.on('export-file', () => callback()),
    onToggleSettings: (callback) => ipcRenderer.on('toggle-settings', () => callback()),
});
//# sourceMappingURL=preload.js.map