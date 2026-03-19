// Fields to preview as chips in popup
const FIELD_LABELS = {
  // Name
  firstName: 'First Name',
  middleName: 'Middle Name',
  lastName: 'Last Name',
  // Contact
  email: 'Email',
  phone: 'Phone',
  gender: 'Gender',
  dob: 'Date of Birth',
  // Social / Links
  linkedin: 'LinkedIn',
  github: 'GitHub',
  twitter: 'Twitter/X',
  instagram: 'Instagram',
  leetcode: 'LeetCode',
  // Professional
  currentCompany: 'Company',
  totalExperience: 'Experience',
  currentCTC: 'Current CTC',
  expectedCTC: 'Expected CTC',
  noticePeriod: 'Notice Period',
  // Address
  flatNo: 'Flat/Building',
  streetName: 'Street',
  landmark: 'Landmark',
  city: 'City',
  state: 'State',
  country: 'Country',
  pinCode: 'PIN/ZIP',
  // Extra
  skills: 'Skills',
  coverLetter: 'Cover Letter',
  resumeName: 'Resume',
};

document.addEventListener('DOMContentLoaded', async () => {
  const btnAutofill = document.getElementById('btn-autofill');
  const btnSettings = document.getElementById('btn-settings');
  const resultMsg = document.getElementById('result-msg');
  const statusText = document.getElementById('status-text');
  const statusBar = document.getElementById('profile-status');
  const fieldChips = document.getElementById('field-chips');

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  // Load saved profile to show preview
  const profile = await chrome.storage.local.get(null);
  const filledFields = Object.keys(FIELD_LABELS).filter(k => profile[k]);
  const emptyFields = Object.keys(FIELD_LABELS).filter(k => !profile[k] && k !== 'resumeName');

  if (filledFields.length === 0) {
    statusBar.querySelector('.dot').className = 'dot dot-yellow';
    statusText.textContent = 'No profile saved — open Settings';
  } else {
    const dot = statusBar.querySelector('.dot');
    dot.className = emptyFields.length > 0 ? 'dot dot-yellow' : 'dot dot-green';
    statusText.textContent = `${filledFields.length} field${filledFields.length !== 1 ? 's' : ''} ready`;
  }

  // Show chips for filled fields
  filledFields.forEach(key => {
    const chip = document.createElement('span');
    chip.className = 'chip filled';
    chip.textContent = FIELD_LABELS[key];
    fieldChips.appendChild(chip);
  });

  // Show unfilled chips dimly
  emptyFields.forEach(key => {
    const chip = document.createElement('span');
    chip.className = 'chip';
    chip.textContent = FIELD_LABELS[key];
    fieldChips.appendChild(chip);
  });

  // Settings button
  btnSettings.addEventListener('click', () => {
    chrome.runtime.openOptionsPage();
  });

  // Autofill button
  btnAutofill.addEventListener('click', async () => {
    if (filledFields.length === 0) {
      showResult('error', 'No profile data saved. Open Settings first.');
      return;
    }

    btnAutofill.disabled = true;
    btnAutofill.innerHTML = `<div class="spinner"></div> Filling...`;

    try {
      const results = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: triggerAutofill,
        args: [profile],
      });

      const result = results?.[0]?.result;

      if (result?.success) {
        showResult('success', `Filled ${result.count} field${result.count !== 1 ? 's' : ''} successfully!`);
      } else if (result?.message) {
        showResult('info', result.message);
      } else {
        showResult('error', 'Could not find form fields. Make sure the apply form is open.');
      }
    } catch (err) {
      showResult('error', `Error: ${err.message}`);
    } finally {
      btnAutofill.disabled = false;
      btnAutofill.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
          <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        Auto Fill Form`;
    }
  });

  function showResult(type, text) {
    resultMsg.className = `result ${type}`;
    resultMsg.textContent = text;
    resultMsg.classList.remove('hidden');
  }
});

// This function is injected into the page — must be self-contained
function triggerAutofill(profile) {
  window.dispatchEvent(new CustomEvent('job-autofill', { detail: profile }));

  return new Promise(resolve => {
    const timeout = setTimeout(() => {
      resolve({ success: false, message: 'Timed out — open the apply form and try again.' });
    }, 3000);

    window.addEventListener('job-autofill-result', (e) => {
      clearTimeout(timeout);
      resolve(e.detail);
    }, { once: true });
  });
}
