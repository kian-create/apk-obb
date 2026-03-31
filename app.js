const dropzone = document.getElementById('dropzone');
const fileInput = document.getElementById('fileInput');
const uploadList = document.getElementById('uploadList');
const clearBtn = document.getElementById('clearBtn');
const chooseBtn = document.getElementById('chooseBtn');
const queueCount = document.getElementById('queueCount');
const shareBox = document.getElementById('shareBox');
const shareLink = document.getElementById('shareLink');
const copyBtn = document.getElementById('copyBtn');
const template = document.getElementById('uploadItemTemplate');

let completedUploads = 0;

const formatFileSize = (bytes) => {
  if (bytes < 1024) return `${bytes} B`;
  const units = ['KB', 'MB', 'GB', 'TB'];
  let size = bytes / 1024;
  let unit = units[0];

  for (let i = 1; i < units.length && size >= 1024; i += 1) {
    size /= 1024;
    unit = units[i];
  }

  return `${size.toFixed(1)} ${unit}`;
};

const simulateUpload = (row) => {
  const bar = row.querySelector('.bar');
  const status = row.querySelector('.status');
  let progress = 0;

  status.textContent = 'Uploading...';

  const timer = setInterval(() => {
    progress += Math.random() * 22;

    if (progress >= 100) {
      progress = 100;
      clearInterval(timer);
      status.textContent = 'Uploaded';
      completedUploads += 1;
      if (completedUploads === uploadList.children.length) {
        const token = Math.random().toString(36).slice(2, 10);
        shareLink.value = `${window.location.origin}/share/${token}`;
        shareBox.hidden = false;
      }
    }

    bar.style.width = `${progress}%`;
  }, 220);
};

const addFiles = (files) => {
  Array.from(files).forEach((file) => {
    const fragment = template.content.cloneNode(true);
    const row = fragment.querySelector('.upload-item');

    row.querySelector('.filename').textContent = file.name;
    row.querySelector('.size').textContent = formatFileSize(file.size);

    uploadList.appendChild(fragment);
    simulateUpload(uploadList.lastElementChild);
  });

  const total = uploadList.children.length;
  queueCount.textContent = `${total} file${total === 1 ? '' : 's'} in queue.`;
  shareBox.hidden = true;
};

const preventDefaults = (event) => {
  event.preventDefault();
  event.stopPropagation();
};

['dragenter', 'dragover', 'dragleave', 'drop'].forEach((eventName) => {
  dropzone.addEventListener(eventName, preventDefaults);
});

['dragenter', 'dragover'].forEach((eventName) => {
  dropzone.addEventListener(eventName, () => dropzone.classList.add('dragover'));
});

['dragleave', 'drop'].forEach((eventName) => {
  dropzone.addEventListener(eventName, () => dropzone.classList.remove('dragover'));
});

dropzone.addEventListener('drop', (event) => {
  addFiles(event.dataTransfer.files);
});

fileInput.addEventListener('change', (event) => {
  addFiles(event.target.files);
  fileInput.value = '';
});

chooseBtn.addEventListener('click', () => {
  fileInput.click();
});

clearBtn.addEventListener('click', () => {
  uploadList.innerHTML = '';
  completedUploads = 0;
  queueCount.textContent = 'No files queued yet.';
  shareBox.hidden = true;
});

copyBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(shareLink.value);
    copyBtn.textContent = 'Copied!';
    setTimeout(() => {
      copyBtn.textContent = 'Copy link';
    }, 1000);
  } catch {
    copyBtn.textContent = 'Copy failed';
  }
});
