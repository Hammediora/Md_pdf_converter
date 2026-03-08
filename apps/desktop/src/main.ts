/**
 * DocFlip Desktop — Electron Main Process
 */

import { app, BrowserWindow, ipcMain, dialog, Menu, shell } from 'electron';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));

let mainWindow: BrowserWindow | null = null;

function createWindow(): void {
    mainWindow = new BrowserWindow({
        width: 1100,
        height: 750,
        minWidth: 800,
        minHeight: 600,
        titleBarStyle: 'hiddenInset',
        trafficLightPosition: { x: 16, y: 16 },
        vibrancy: 'under-window',
        backgroundColor: '#00000000',
        webPreferences: {
            preload: join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: false,
        },
        show: false,
    });

    mainWindow.loadFile(join(__dirname, '..', 'renderer', 'index.html'));

    mainWindow.once('ready-to-show', () => {
        mainWindow?.show();
    });

    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}

// Application Menu — macOS style
function createMenu(): void {
    const isMac = process.platform === 'darwin';

    const template: Electron.MenuItemConstructorOptions[] = [
        ...(isMac
            ? [
                {
                    label: app.name,
                    submenu: [
                        { role: 'about' as const },
                        { type: 'separator' as const },
                        {
                            label: 'Settings',
                            accelerator: 'CmdOrCtrl+,',
                            click: () => mainWindow?.webContents.send('toggle-settings'),
                        },
                        { type: 'separator' as const },
                        { role: 'hide' as const },
                        { role: 'hideOthers' as const },
                        { role: 'unhide' as const },
                        { type: 'separator' as const },
                        { role: 'quit' as const },
                    ],
                },
            ]
            : []),
        {
            label: 'File',
            submenu: [
                {
                    label: 'Open File',
                    accelerator: 'CmdOrCtrl+O',
                    click: async () => {
                        const result = await dialog.showOpenDialog({
                            properties: ['openFile'],
                            filters: [
                                { name: 'Supported Files', extensions: ['md', 'markdown', 'pdf'] },
                                { name: 'Markdown', extensions: ['md', 'markdown'] },
                                { name: 'PDF', extensions: ['pdf'] },
                            ],
                        });
                        if (!result.canceled && result.filePaths.length > 0) {
                            mainWindow?.webContents.send('file-opened', result.filePaths[0]);
                        }
                    },
                },
                {
                    label: 'Export',
                    accelerator: 'CmdOrCtrl+E',
                    click: () => mainWindow?.webContents.send('export-file'),
                },
                { type: 'separator' },
                isMac ? { role: 'close' as const } : { role: 'quit' as const },
            ],
        },
        {
            label: 'Edit',
            submenu: [
                { role: 'undo' },
                { role: 'redo' },
                { type: 'separator' },
                { role: 'cut' },
                { role: 'copy' },
                { role: 'paste' },
                { role: 'selectAll' },
            ],
        },
        {
            label: 'View',
            submenu: [
                { role: 'reload' },
                { role: 'toggleDevTools' },
                { type: 'separator' },
                { role: 'resetZoom' },
                { role: 'zoomIn' },
                { role: 'zoomOut' },
                { type: 'separator' },
                { role: 'togglefullscreen' },
            ],
        },
        {
            label: 'Window',
            submenu: [
                { role: 'minimize' },
                ...(isMac ? [{ type: 'separator' as const }, { role: 'front' as const }] : []),
            ],
        },
        {
            label: 'Help',
            submenu: [
                {
                    label: 'DocFlip Documentation',
                    click: () => shell.openExternal('https://github.com/docflip'),
                },
            ],
        },
    ];

    const menu = Menu.buildFromTemplate(template);
    Menu.setApplicationMenu(menu);
}

// IPC Handlers
function setupIPC(): void {
    ipcMain.handle('convert-md-to-pdf', async (_event, options) => {
        const { mdToPdf } = await import('@docflip/core');
        return mdToPdf(options);
    });

    ipcMain.handle('convert-pdf-to-md', async (_event, options) => {
        const { pdfToMd } = await import('@docflip/core');
        return pdfToMd(options);
    });

    ipcMain.handle('detect-capabilities', async () => {
        const { detectCapabilities } = await import('@docflip/core');
        return detectCapabilities();
    });

    ipcMain.handle('render-markdown', async (_event, markdown, theme) => {
        const { renderMarkdownToHtml } = await import('@docflip/core');
        return renderMarkdownToHtml(markdown, theme);
    });

    ipcMain.handle('open-file-dialog', async () => {
        const result = await dialog.showOpenDialog({
            properties: ['openFile'],
            filters: [
                { name: 'Supported Files', extensions: ['md', 'markdown', 'pdf'] },
            ],
        });
        if (!result.canceled && result.filePaths.length > 0) {
            return result.filePaths[0];
        }
        return null;
    });

    ipcMain.handle('save-file-dialog', async (_event, defaultName: string) => {
        const ext = defaultName.endsWith('.pdf') ? 'pdf' : 'md';
        const result = await dialog.showSaveDialog({
            defaultPath: defaultName,
            filters: [
                { name: ext === 'pdf' ? 'PDF' : 'Markdown', extensions: [ext] },
            ],
        });
        return result.canceled ? null : result.filePath;
    });

    ipcMain.handle('read-file', async (_event, filePath: string) => {
        const { readFile } = await import('node:fs/promises');
        return readFile(filePath, 'utf-8');
    });
}

// App lifecycle
app.whenReady().then(() => {
    createMenu();
    setupIPC();
    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});
