// ─── Tab navigation ───────────────────────────────────────────────────────────

const TAB_TITLES = {
  personal: 'Personal Information',
  address: 'Address',
  professional: 'Professional Details',
  resume: 'Resume / CV',
  extra: 'Extra Fields',
};

document.querySelectorAll('.nav-item').forEach(btn => {
  btn.addEventListener('click', () => {
    switchTab(btn.dataset.tab);
  });
});

function switchTab(tab) {
  document.querySelectorAll('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  document.querySelectorAll('.tab-content').forEach(s => s.classList.remove('active'));
  document.getElementById(`tab-${tab}`)?.classList.add('active');
  document.getElementById('tab-title').textContent = TAB_TITLES[tab] || tab;
}

// ─── Storage keys (all text fields) ──────────────────────────────────────────

const TEXT_FIELDS = [
  // Personal / Name
  'firstName', 'middleName', 'lastName',
  // Contact
  'email', 'phone',
  // Personal details
  'gender', 'dob',
  // Social profiles
  'linkedin', 'github', 'twitter', 'instagram', 'leetcode',
  // Address breakdown
  'flatNo', 'streetName', 'landmark', 'city', 'state', 'country', 'pinCode',
  // Professional
  'currentCompany', 'totalExperience', 'noticePeriod', 'currentCTC', 'expectedCTC',
  // Extra
  'skills', 'coverLetter',
];

// ─── Load saved data ──────────────────────────────────────────────────────────

async function loadSettings() {
  const data = await chrome.storage.local.get(null);

  TEXT_FIELDS.forEach(key => {
    const el = document.getElementById(key);
    if (el && data[key]) el.value = data[key];
  });

  if (data.resumeName) {
    showResumePreview(data.resumeName, data.resumeSize || 0);
  }
}

// ─── Save settings ────────────────────────────────────────────────────────────

document.getElementById('btn-save').addEventListener('click', saveSettings);

async function saveSettings() {
  const payload = {};

  TEXT_FIELDS.forEach(key => {
    const el = document.getElementById(key);
    if (el) payload[key] = el.value.trim();
  });

  await chrome.storage.local.set(payload);
  showToast('Settings saved successfully!');
}

function showToast(msg, duration = 2500) {
  const toast = document.getElementById('save-toast');
  toast.textContent = msg;
  toast.classList.remove('hidden');
  setTimeout(() => toast.classList.add('hidden'), duration);
}

// ─── Resume upload ────────────────────────────────────────────────────────────

const dropZone = document.getElementById('resume-drop-zone');
const fileInput = document.getElementById('resumeFile');
const btnBrowse = document.getElementById('btn-browse');
const btnRemove = document.getElementById('btn-remove-resume');
const resumePreview = document.getElementById('resume-preview');

const MAX_SIZE_MB = 5;

btnBrowse.addEventListener('click', () => fileInput.click());
dropZone.addEventListener('click', (e) => {
  if (e.target !== btnBrowse) fileInput.click();
});

dropZone.addEventListener('dragover', (e) => {
  e.preventDefault();
  dropZone.classList.add('drag-over');
});
dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
dropZone.addEventListener('drop', (e) => {
  e.preventDefault();
  dropZone.classList.remove('drag-over');
  const file = e.dataTransfer.files[0];
  if (file) processResume(file);
});

fileInput.addEventListener('change', () => {
  const file = fileInput.files[0];
  if (file) processResume(file);
});

btnRemove.addEventListener('click', async () => {
  await chrome.storage.local.remove(['resumeData', 'resumeName', 'resumeSize', 'resumeType']);
  resumePreview.classList.add('hidden');
  dropZone.classList.remove('hidden');
  fileInput.value = '';
  showToast('Resume removed.');
});

function processResume(file) {
  const sizeMB = file.size / 1024 / 1024;
  if (sizeMB > MAX_SIZE_MB) {
    alert(`File is too large (${sizeMB.toFixed(1)} MB). Maximum size is ${MAX_SIZE_MB} MB.`);
    return;
  }

  const allowed = ['application/pdf', 'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
  if (!allowed.includes(file.type) && !file.name.match(/\.(pdf|doc|docx)$/i)) {
    alert('Only PDF, DOC, or DOCX files are supported.');
    return;
  }

  const reader = new FileReader();
  reader.onload = async (e) => {
    const base64 = e.target.result;
    await chrome.storage.local.set({
      resumeData: base64,
      resumeName: file.name,
      resumeSize: file.size,
      resumeType: file.type,
    });
    showResumePreview(file.name, file.size);
    showToast('Resume saved!');
  };
  reader.readAsDataURL(file);
}

function showResumePreview(name, size) {
  document.getElementById('resume-name').textContent = name;
  document.getElementById('resume-size').textContent = formatBytes(size);
  dropZone.classList.add('hidden');
  resumePreview.classList.remove('hidden');
}

function formatBytes(bytes) {
  if (bytes === 0) return '0 Bytes';
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / 1024 / 1024).toFixed(1) + ' MB';
}

// ─── Init ─────────────────────────────────────────────────────────────────────

loadSettings();
