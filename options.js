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
  // Professional summary
  'totalExperience', 'noticePeriod', 'currentCTC', 'expectedCTC',
  // Extra
  'skills', 'coverLetter',
];

// ─── Work Experience ──────────────────────────────────────────────────────────

let workExperiences = [{}];

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function collectExperienceData() {
  return Array.from(document.querySelectorAll('.exp-entry')).map(entry => ({
    companyName:      entry.querySelector('[name="expCompanyName"]').value.trim(),
    jobTitle:         entry.querySelector('[name="expJobTitle"]').value.trim(),
    location:         entry.querySelector('[name="expLocation"]').value.trim(),
    dateOfJoining:    entry.querySelector('[name="expDateOfJoining"]').value,
    dateOfLeaving:    entry.querySelector('[name="expDateOfLeaving"]').value,
    currentlyWorking: entry.querySelector('[name="expCurrentlyWorking"]').checked,
    _expanded:        !entry.querySelector('.exp-entry-body').classList.contains('hidden'),
  }));
}

function createExperienceEntry(index, data = {}, expanded = false) {
  const entry = document.createElement('div');
  entry.className = 'exp-entry';

  const labelText = data.companyName
    ? (data.jobTitle ? `${data.companyName} — ${data.jobTitle}` : data.companyName)
    : `Experience ${index + 1}`;

  entry.innerHTML = `
    <div class="exp-entry-header${expanded ? '' : ' collapsed'}">
      <div class="exp-entry-toggle">
        <svg class="exp-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <polyline points="6 9 12 15 18 9"/>
        </svg>
        <span class="exp-entry-title">${escapeHtml(labelText)}</span>
      </div>
      <button type="button" class="btn-icon exp-remove-btn" title="Remove experience">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      </button>
    </div>
    <div class="exp-entry-body${expanded ? '' : ' hidden'}">
      <div class="form-grid">
        <div class="form-group">
          <label>Company Name</label>
          <input type="text" name="expCompanyName" placeholder="e.g. Infosys Ltd" value="${escapeHtml(data.companyName || '')}">
        </div>
        <div class="form-group">
          <label>Job Title</label>
          <input type="text" name="expJobTitle" placeholder="e.g. Software Engineer" value="${escapeHtml(data.jobTitle || '')}">
        </div>
        <div class="form-group">
          <label>Location</label>
          <input type="text" name="expLocation" placeholder="e.g. Bengaluru, India" value="${escapeHtml(data.location || '')}">
        </div>
        <div class="form-group">
          <label>Date of Joining</label>
          <input type="month" name="expDateOfJoining" value="${escapeHtml(data.dateOfJoining || '')}">
        </div>
        <div class="form-group exp-end-date-group${data.currentlyWorking ? ' exp-date-disabled' : ''}">
          <label>Date of Leaving</label>
          <input type="month" name="expDateOfLeaving" value="${escapeHtml(data.dateOfLeaving || '')}" ${data.currentlyWorking ? 'disabled' : ''}>
        </div>
        <div class="form-group full-width">
          <label class="checkbox-label">
            <input type="checkbox" name="expCurrentlyWorking" ${data.currentlyWorking ? 'checked' : ''}>
            <span>Currently working here</span>
          </label>
        </div>
      </div>
    </div>
  `;

  // Toggle collapse/expand
  entry.querySelector('.exp-entry-header').addEventListener('click', (e) => {
    if (e.target.closest('.exp-remove-btn')) return;
    const header = entry.querySelector('.exp-entry-header');
    const body   = entry.querySelector('.exp-entry-body');
    const isNowCollapsed = header.classList.toggle('collapsed');
    body.classList.toggle('hidden', isNowCollapsed);
  });

  // Remove button
  entry.querySelector('.exp-remove-btn').addEventListener('click', () => {
    const all = collectExperienceData();
    const idx = Array.from(document.querySelectorAll('.exp-entry')).indexOf(entry);
    all.splice(idx, 1);
    workExperiences = all.length ? all : [{}];
    renderExperiences();
  });

  // Currently working checkbox
  const checkbox    = entry.querySelector('[name="expCurrentlyWorking"]');
  const endInput    = entry.querySelector('[name="expDateOfLeaving"]');
  const endGroup    = entry.querySelector('.exp-end-date-group');
  checkbox.addEventListener('change', () => {
    endInput.disabled = checkbox.checked;
    endGroup.classList.toggle('exp-date-disabled', checkbox.checked);
    if (checkbox.checked) endInput.value = '';
  });

  // Live-update header title
  const companyInput = entry.querySelector('[name="expCompanyName"]');
  const jobInput     = entry.querySelector('[name="expJobTitle"]');
  const titleEl      = entry.querySelector('.exp-entry-title');
  function updateTitle() {
    const c = companyInput.value.trim();
    const j = jobInput.value.trim();
    const i = Array.from(document.querySelectorAll('.exp-entry')).indexOf(entry);
    titleEl.textContent = c ? (j ? `${c} — ${j}` : c) : `Experience ${i + 1}`;
  }
  companyInput.addEventListener('input', updateTitle);
  jobInput.addEventListener('input', updateTitle);

  return entry;
}

function renderExperiences() {
  const list = document.getElementById('experience-list');
  list.innerHTML = '';
  workExperiences.forEach((data, i) => {
    const expanded = data._expanded !== undefined ? data._expanded : (i === 0);
    list.appendChild(createExperienceEntry(i, data, expanded));
  });
}

document.getElementById('btn-add-experience').addEventListener('click', () => {
  workExperiences = collectExperienceData();
  workExperiences.push({ _expanded: true });
  renderExperiences();
});

// ─── Load saved data ──────────────────────────────────────────────────────────

async function loadSettings() {
  const data = await chrome.storage.local.get(null);

  TEXT_FIELDS.forEach(key => {
    const el = document.getElementById(key);
    if (el && data[key]) el.value = data[key];
  });

  if (data.workExperiences && data.workExperiences.length > 0) {
    workExperiences = data.workExperiences;
    renderExperiences();
  }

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

  payload.workExperiences = collectExperienceData().map(({ _expanded, ...rest }) => rest);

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

renderExperiences(); // show first empty entry immediately
loadSettings();      // async: replaces with saved data if any
