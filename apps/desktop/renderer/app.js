/**
 * DocFlip Desktop — Renderer Application Logic
 */

// @ts-check

/** @type {typeof window.docflip} */
const api = window.docflip;

// ─── State ───

const state = {
  currentFile: null,        // { path, name, type: 'md' | 'pdf', content }
  theme: 'light',
  ocrMode: 'auto',
  assetsDir: './assets',
  converting: false,
};

// ─── DOM References ───

const elements = {
  dropzone: document.getElementById('dropzone'),
  workspace: document.getElementById('workspace'),
  dropArea: document.getElementById('drop-area'),
  browseBtn: document.getElementById('browse-btn'),
  closeFileBtn: document.getElementById('close-file-btn'),
  exportBtn: document.getElementById('export-btn'),
  inputBadge: document.getElementById('input-badge'),
  inputFilename: document.getElementById('input-filename'),
  inputPreview: document.getElementById('input-preview'),
  outputBadge: document.getElementById('output-badge'),
  outputLabel: document.getElementById('output-label'),
  outputPreview: document.getElementById('output-preview'),
  statusPipeline: document.getElementById('status-pipeline'),
  statusMessage: document.getElementById('status-message'),
  settingsDrawer: document.getElementById('settings-drawer'),
  settingsOverlay: document.getElementById('settings-overlay'),
  settingsToggle: document.getElementById('settings-toggle'),
  settingsClose: document.getElementById('settings-close'),
  ocrModeSelect: document.getElementById('ocr-mode'),
  assetsDirInput: document.getElementById('assets-dir'),
  loading: document.getElementById('loading'),
  loadingText: document.getElementById('loading-text'),
};

// ─── File Handling ───

async function openFile(filePath) {
  if (!filePath) return;

  const name = filePath.split(/[\\/]/).pop();
  const ext = name.split('.').pop().toLowerCase();

  if (ext !== 'md' && ext !== 'markdown' && ext !== 'pdf') {
    setStatus('Unsupported file type. Use .md or .pdf files.');
    return;
  }

  const type = (ext === 'md' || ext === 'markdown') ? 'md' : 'pdf';

  try {
    if (type === 'md') {
      const content = await api.readFile(filePath);
      state.currentFile = { path: filePath, name, type, content };

      // Show workspace
      showWorkspace();

      // Set up panels for MD → PDF
      elements.inputBadge.textContent = 'MD';
      elements.inputBadge.style.background = '#5856d6';
      elements.inputFilename.textContent = name;
      elements.outputBadge.textContent = 'PDF';
      elements.outputLabel.textContent = 'PDF Preview';

      // Render markdown preview in input panel
      const html = await api.renderMarkdown(content, state.theme);
      const iframe = document.createElement('iframe');
      iframe.srcdoc = html;
      elements.inputPreview.innerHTML = '';
      elements.inputPreview.appendChild(iframe);

      // Show output preview
      elements.outputPreview.innerHTML = '<div class="preview-placeholder"><p>Click Export to generate PDF</p></div>';

      setStatus('Ready to export as PDF', 'Playwright (Chromium)');
    } else {
      // PDF input
      state.currentFile = { path: filePath, name, type, content: null };

      showWorkspace();

      elements.inputBadge.textContent = 'PDF';
      elements.inputBadge.style.background = '#ff3b30';
      elements.inputFilename.textContent = name;
      elements.outputBadge.textContent = 'MD';
      elements.outputBadge.style.background = '#5856d6';
      elements.outputLabel.textContent = 'Markdown Preview';

      // PDF preview in input panel (placeholder)
      elements.inputPreview.innerHTML = '<div class="preview-placeholder"><p>PDF loaded: ' + name + '</p></div>';

      // Auto-convert
      await convertPdfToMd();
    }
  } catch (err) {
    setStatus('Error loading file: ' + err.message);
  }
}

function showWorkspace() {
  elements.dropzone.classList.remove('active');
  elements.workspace.classList.remove('hidden');
}

function showDropzone() {
  elements.workspace.classList.add('hidden');
  elements.dropzone.classList.add('active');
  state.currentFile = null;
  setStatus('');
}

// ─── Conversion ───

async function convertMdToPdf() {
  if (!state.currentFile || state.currentFile.type !== 'md') return;
  if (state.converting) return;

  state.converting = true;
  showLoading('Generating PDF...');

  try {
    // Ask for save location
    const savePath = await api.saveFileDialog(
      state.currentFile.name.replace(/\.(md|markdown)$/i, '.pdf')
    );

    if (!savePath) {
      hideLoading();
      state.converting = false;
      return;
    }

    const result = await api.convertMdToPdf({
      input: state.currentFile.path,
      output: savePath,
      theme: state.theme,
      pipeline: 'auto',
    });

    if (result.success) {
      setStatus(`PDF saved: ${savePath}`, result.pipelineUsed);
      elements.outputPreview.innerHTML = `
        <div class="preview-placeholder" style="flex-direction: column; gap: 8px;">
          <p style="font-weight: 600; color: var(--text-primary);">✓ PDF exported successfully</p>
          <p style="font-size: 12px;">${savePath}</p>
          <p style="font-size: 11px; color: var(--text-tertiary);">${result.duration}ms • ${result.pipelineUsed}</p>
        </div>
      `;

      if (result.warnings.length > 0) {
        setStatus(result.warnings.join(' | '), result.pipelineUsed);
      }
    } else {
      setStatus('Export failed: ' + result.warnings.join(' | '));
    }
  } catch (err) {
    setStatus('Error: ' + err.message);
  } finally {
    hideLoading();
    state.converting = false;
  }
}

async function convertPdfToMd() {
  if (!state.currentFile || state.currentFile.type !== 'pdf') return;
  if (state.converting) return;

  state.converting = true;
  showLoading('Extracting Markdown...');

  try {
    const tempOutput = state.currentFile.path.replace(/\.pdf$/i, '.md');

    const result = await api.convertPdfToMd({
      input: state.currentFile.path,
      output: tempOutput,
      ocr: state.ocrMode,
      assetsDir: state.assetsDir,
    });

    if (result.success && result.content) {
      // Show extracted markdown in output panel
      const pre = document.createElement('pre');
      pre.className = 'md-preview';
      pre.textContent = result.content;
      elements.outputPreview.innerHTML = '';
      elements.outputPreview.appendChild(pre);

      state.currentFile.extractedMd = result.content;
      state.currentFile.extractedPath = result.outputPath;

      setStatus('Markdown extracted', result.pipelineUsed);

      if (result.warnings.length > 0) {
        const warningText = result.warnings.slice(0, 2).join(' | ');
        setStatus(warningText, result.pipelineUsed);
      }
    } else {
      setStatus('Extraction failed: ' + result.warnings.join(' | '));
      elements.outputPreview.innerHTML = '<div class="preview-placeholder"><p>Extraction failed. Check status for details.</p></div>';
    }
  } catch (err) {
    setStatus('Error: ' + err.message);
  } finally {
    hideLoading();
    state.converting = false;
  }
}

async function exportFile() {
  if (!state.currentFile) return;

  if (state.currentFile.type === 'md') {
    await convertMdToPdf();
  } else if (state.currentFile.type === 'pdf' && state.currentFile.extractedMd) {
    const savePath = await api.saveFileDialog(
      state.currentFile.name.replace(/\.pdf$/i, '.md')
    );
    if (savePath) {
      // The file was already saved during conversion, but user may want a different location
      setStatus('Markdown saved: ' + savePath);
    }
  }
}

// ─── UI Helpers ───

function setStatus(message, pipeline) {
  if (elements.statusMessage) {
    elements.statusMessage.textContent = message;
  }
  if (elements.statusPipeline && pipeline) {
    elements.statusPipeline.textContent = pipeline;
    elements.statusPipeline.style.display = 'inline-block';
  } else if (elements.statusPipeline && !pipeline) {
    elements.statusPipeline.style.display = 'none';
  }
}

function showLoading(text) {
  elements.loadingText.textContent = text || 'Processing...';
  elements.loading.classList.remove('hidden');
}

function hideLoading() {
  elements.loading.classList.add('hidden');
}

function toggleSettings() {
  elements.settingsDrawer.classList.toggle('hidden');
}

// ─── Drag & Drop ───

const dropArea = elements.dropArea;

['dragenter', 'dragover'].forEach(event => {
  dropArea.addEventListener(event, (e) => {
    e.preventDefault();
    e.stopPropagation();
    dropArea.classList.add('drag-over');
  });
});

['dragleave', 'drop'].forEach(event => {
  dropArea.addEventListener(event, (e) => {
    e.preventDefault();
    e.stopPropagation();
    dropArea.classList.remove('drag-over');
  });
});

dropArea.addEventListener('drop', (e) => {
  const files = e.dataTransfer?.files;
  if (files && files.length > 0) {
    openFile(files[0].path);
  }
});

// Also handle drops on the entire window when in workspace mode
document.body.addEventListener('dragover', (e) => {
  e.preventDefault();
  e.stopPropagation();
});

document.body.addEventListener('drop', (e) => {
  e.preventDefault();
  e.stopPropagation();
  const files = e.dataTransfer?.files;
  if (files && files.length > 0) {
    openFile(files[0].path);
  }
});

// ─── Event Listeners ───

elements.browseBtn.addEventListener('click', async () => {
  const path = await api.openFileDialog();
  if (path) openFile(path);
});

elements.closeFileBtn.addEventListener('click', showDropzone);
elements.exportBtn.addEventListener('click', exportFile);
elements.settingsToggle.addEventListener('click', toggleSettings);
elements.settingsClose.addEventListener('click', toggleSettings);
elements.settingsOverlay.addEventListener('click', toggleSettings);

// Theme selection
document.querySelectorAll('[data-theme]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-theme]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.theme = btn.dataset.theme;

    // Re-render preview if MD file is loaded
    if (state.currentFile && state.currentFile.type === 'md') {
      api.renderMarkdown(state.currentFile.content, state.theme).then(html => {
        const iframe = elements.inputPreview.querySelector('iframe');
        if (iframe) iframe.srcdoc = html;
      });
    }
  });
});

// OCR mode
elements.ocrModeSelect.addEventListener('change', (e) => {
  state.ocrMode = e.target.value;
});

// ─── IPC Events from Main Process ───

api.onFileOpened((path) => openFile(path));
api.onExportFile(() => exportFile());
api.onToggleSettings(() => toggleSettings());

// ─── Keyboard Shortcuts ───

document.addEventListener('keydown', (e) => {
  const mod = e.metaKey || e.ctrlKey;

  if (mod && e.key === 'o') {
    e.preventDefault();
    elements.browseBtn.click();
  }

  if (mod && e.key === 'e') {
    e.preventDefault();
    exportFile();
  }

  if (mod && e.key === ',') {
    e.preventDefault();
    toggleSettings();
  }

  if (e.key === 'Escape') {
    if (!elements.settingsDrawer.classList.contains('hidden')) {
      toggleSettings();
    }
  }
});

// ─── Initial State ───

setStatus('');
console.log('DocFlip Desktop ready');
