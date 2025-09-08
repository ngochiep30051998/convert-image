const fileInput = document.getElementById('fileInput');
const preview = document.getElementById('preview');
const uploadBtn = document.getElementById('uploadBtn');
const formatSel = document.getElementById('format');
const countEl = document.getElementById('count');
const sizeEl = document.getElementById('size');
const selectedNames = document.getElementById('selectedNames');
const clearBtn = document.getElementById('clearBtn');
const dropArea = document.getElementById('dropArea');
const zipToggle = document.getElementById('zipToggle');

let selectedFiles = [];

fileInput.addEventListener('change', (e) => {
  addFiles(Array.from(e.target.files));
});

function addFiles(files) {
  selectedFiles = selectedFiles.concat(files);
  renderPreviews();
}

function renderPreviews() {
  preview.innerHTML = '';
  let total = 0;
  selectedFiles.forEach(file => {
    total += file.size;
    const url = URL.createObjectURL(file);
    const wrap = document.createElement('div');
    wrap.className = 'thumb-wrap';
    const img = document.createElement('img');
    img.src = url;
    img.className = 'thumb';
    const meta = document.createElement('div');
    meta.className = 'meta';
    meta.textContent = file.name;
    wrap.appendChild(img);
    wrap.appendChild(meta);
    preview.appendChild(wrap);
  });

  countEl.textContent = `${selectedFiles.length} file(s)`;
  sizeEl.textContent = selectedFiles.length ? `Total size: ${(total/1024/1024).toFixed(2)} MB` : '';
  selectedNames.textContent = selectedFiles.slice(0,3).map(f => f.name).join(', ') || '-';
}

clearBtn.addEventListener('click', () => {
  selectedFiles = [];
  fileInput.value = '';
  renderPreviews();
});

// Drag & drop
['dragenter','dragover'].forEach(ev => dropArea.addEventListener(ev, e => { e.preventDefault(); dropArea.classList.add('dragover'); }));
['dragleave','drop'].forEach(ev => dropArea.addEventListener(ev, e => { e.preventDefault(); dropArea.classList.remove('dragover'); }));
dropArea.addEventListener('drop', (e) => {
  const dt = e.dataTransfer;
  if (!dt) return;
  const files = Array.from(dt.files).filter(f => f.type.startsWith('image/'));
  if (files.length) addFiles(files);
});

uploadBtn.addEventListener('click', async () => {
  if (!selectedFiles.length) return alert('Choose some images first');
  const format = formatSel.value;
  const useZip = zipToggle.checked;

  const form = new FormData();
  selectedFiles.forEach(f => form.append('images', f));
  form.append('format', format);

  uploadBtn.disabled = true;
  uploadBtn.textContent = 'Uploading...';

  try {
    const resp = await fetch('/convert', { method: 'POST', body: form });
    if (!resp.ok) {
      const err = await resp.json().catch(() => ({}));
      throw new Error(err.error || 'Conversion failed');
    }

    const blob = await resp.blob();
    const disposition = resp.headers.get('Content-Disposition') || '';
    const filenameMatch = disposition.match(/filename\*=UTF-8''(.+)|filename="?([^";]+)"?/i);
    let filename = 'converted.zip';
    if (filenameMatch) filename = decodeURIComponent((filenameMatch[1] || filenameMatch[2] || 'converted').replace(/\"/g, ''));

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  } catch (err) {
    alert(err.message || 'Upload error');
  } finally {
    uploadBtn.disabled = false;
    uploadBtn.textContent = 'Upload & Convert';
  }
});
