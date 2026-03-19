/**
 * Job Autofill — Content Script
 * Generic autofill for any hiring platform (Keka, Greenhouse, Darwinbox, Ashby, PyjAmaHR, custom pages).
 */

// ─── Field detection config ───────────────────────────────────────────────────

const FIELD_MAP = [
  // ── Name fields ──────────────────────────────────────────────────────────────
  {
    key: 'firstName',
    selectors: [
      'input[formcontrolname*="first" i]',
      'input[name*="first" i]',
      'input[id*="first" i]',
      'input[placeholder*="first name" i]',
      'input[placeholder*="first" i]',
    ],
    labelPatterns: ['first name', 'firstname', 'given name'],
    type: 'text',
  },
  {
    key: 'middleName',
    selectors: [
      'input[formcontrolname*="middle" i]',
      'input[name*="middle" i]',
      'input[id*="middle" i]',
      'input[placeholder*="middle name" i]',
      'input[placeholder*="middle" i]',
    ],
    labelPatterns: ['middle name', 'middlename', 'middle initial'],
    type: 'text',
  },
  {
    key: 'lastName',
    selectors: [
      'input[formcontrolname*="last" i]',
      'input[name*="last" i]',
      'input[id*="last" i]',
      'input[placeholder*="last name" i]',
      'input[placeholder*="last" i]',
      'input[placeholder*="surname" i]',
    ],
    labelPatterns: ['last name', 'lastname', 'surname', 'family name'],
    type: 'text',
  },
  {
    // Computed: firstName + middleName + lastName
    key: 'fullName',
    computed: (p) => [p.firstName, p.middleName, p.lastName].filter(Boolean).join(' '),
    selectors: [
      'input[formcontrolname="name"]',
      'input[formcontrolname*="fullname" i]',
      'input[formcontrolname*="full_name" i]',
      'input[name="name"]',
      'input[name*="fullname" i]',
      'input[name*="full_name" i]',
      'input[id="name"]',
      'input[id*="fullname" i]',
      'input[placeholder*="full name" i]',
      'input[placeholder*="your name" i]',
      'input[placeholder="name" i]',
    ],
    labelPatterns: ['full name', 'fullname', 'applicant name', 'candidate name', 'your name'],
    type: 'text',
  },

  // ── Contact fields ────────────────────────────────────────────────────────────
  {
    key: 'email',
    selectors: [
      'input[type="email"]',
      'input[formcontrolname*="email" i]',
      'input[name*="email" i]',
      'input[id*="email" i]',
      'input[placeholder*="email" i]',
    ],
    labelPatterns: ['email', 'e-mail', 'email address'],
    type: 'text',
  },
  {
    key: 'phone',
    selectors: [
      'input[type="tel"]',
      'input[formcontrolname*="phone" i]',
      'input[formcontrolname*="mobile" i]',
      'input[name*="phone" i]',
      'input[name*="mobile" i]',
      'input[id*="phone" i]',
      'input[placeholder*="phone" i]',
      'input[placeholder*="mobile" i]',
      'input[placeholder*="contact" i]',
    ],
    labelPatterns: ['phone', 'mobile', 'contact number', 'phone number', 'mobile number'],
    type: 'text',
  },

  // ── Personal details ──────────────────────────────────────────────────────────
  {
    key: 'gender',
    selectors: [
      'select[formcontrolname*="gender" i]',
      'select[name*="gender" i]',
      'select[id*="gender" i]',
      'input[formcontrolname*="gender" i]',
      'input[name*="gender" i]',
      'input[id*="gender" i]',
      'input[placeholder*="gender" i]',
    ],
    labelPatterns: ['gender', 'sex'],
    type: 'text',
    alsoSelect: true,
  },
  {
    key: 'dob',
    selectors: [
      'input[type="date"][formcontrolname*="dob" i]',
      'input[type="date"][name*="dob" i]',
      'input[type="date"][id*="dob" i]',
      'input[type="date"][formcontrolname*="birth" i]',
      'input[type="date"][name*="birth" i]',
      'input[type="date"][id*="birth" i]',
      'input[formcontrolname*="dateofbirth" i]',
      'input[formcontrolname*="date_of_birth" i]',
      'input[name*="dateofbirth" i]',
      'input[name*="date_of_birth" i]',
      'input[placeholder*="date of birth" i]',
      'input[placeholder*="birth date" i]',
    ],
    labelPatterns: ['date of birth', 'dob', 'birth date', 'birthdate'],
    type: 'text',
  },

  // ── Address fields ─────────────────────────────────────────────────────────────
  {
    key: 'flatNo',
    selectors: [
      'input[name*="flat" i]', 'input[id*="flat" i]', 'input[placeholder*="flat" i]',
      'input[name*="building" i]', 'input[id*="building" i]', 'input[placeholder*="building" i]',
      'input[name*="house" i]', 'input[id*="house" i]', 'input[placeholder*="house no" i]',
      'input[name*="apartment" i]', 'input[id*="apartment" i]', 'input[placeholder*="apartment" i]',
      'input[name*="address1" i]', 'input[id*="address1" i]',
      'input[name*="address_line1" i]', 'input[id*="address_line1" i]',
      'input[formcontrolname*="address1" i]', 'input[formcontrolname*="addressLine1" i]',
    ],
    labelPatterns: ['flat no', 'flat number', 'building name', 'house no', 'apartment', 'address line 1', 'address 1'],
    type: 'text',
  },
  {
    key: 'streetName',
    selectors: [
      'input[name*="street" i]', 'input[id*="street" i]', 'input[placeholder*="street" i]',
      'input[formcontrolname*="street" i]',
      'input[name*="address2" i]', 'input[id*="address2" i]',
      'input[name*="address_line2" i]', 'input[id*="address_line2" i]',
      'input[formcontrolname*="address2" i]', 'input[formcontrolname*="addressLine2" i]',
    ],
    labelPatterns: ['street', 'street name', 'street address', 'address line 2', 'address 2'],
    type: 'text',
  },
  {
    key: 'landmark',
    selectors: [
      'input[name*="landmark" i]', 'input[id*="landmark" i]', 'input[placeholder*="landmark" i]',
      'input[formcontrolname*="landmark" i]',
    ],
    labelPatterns: ['landmark', 'near landmark', 'nearby landmark'],
    type: 'text',
  },
  {
    key: 'city',
    selectors: [
      'input[formcontrolname="city"]',
      'input[name="city"]',
      'input[id="city"]',
      'input[placeholder="City" i]',
      'input[placeholder*="enter city" i]',
    ],
    labelPatterns: ['city'],
    type: 'text',
  },
  {
    key: 'state',
    selectors: [
      'input[formcontrolname*="state" i]', 'input[name*="state" i]', 'input[id*="state" i]',
      'input[placeholder*="state" i]',
      'select[name*="state" i]', 'select[id*="state" i]', 'select[formcontrolname*="state" i]',
    ],
    labelPatterns: ['state', 'state / province', 'province'],
    type: 'text',
    alsoSelect: true,
  },
  {
    key: 'country',
    selectors: [
      'input[formcontrolname*="country" i]', 'input[name*="country" i]', 'input[id*="country" i]',
      'input[placeholder*="country" i]',
      'select[name*="country" i]', 'select[id*="country" i]', 'select[formcontrolname*="country" i]',
    ],
    labelPatterns: ['country'],
    type: 'text',
    alsoSelect: true,
  },
  {
    key: 'pinCode',
    selectors: [
      'input[name*="pincode" i]', 'input[id*="pincode" i]', 'input[placeholder*="pin code" i]',
      'input[name*="zipcode" i]', 'input[id*="zipcode" i]', 'input[placeholder*="zip" i]',
      'input[name*="postal" i]', 'input[id*="postal" i]', 'input[placeholder*="postal" i]',
      'input[formcontrolname*="pin" i]', 'input[formcontrolname*="zip" i]',
    ],
    labelPatterns: ['pin code', 'pincode', 'zip code', 'postal code', 'zip / postal code'],
    type: 'text',
  },
  {
    // Computed: flat, street, landmark, city, state, country, pinCode joined
    key: 'fullAddress',
    computed: (p) => [p.flatNo, p.streetName, p.landmark, p.city, p.state, p.country, p.pinCode].filter(Boolean).join(', '),
    selectors: [
      'textarea[formcontrolname*="address" i]',
      'textarea[name*="address" i]',
      'textarea[id*="address" i]',
      'textarea[placeholder*="address" i]',
      'input[formcontrolname*="address" i]',
      'input[name*="address" i]',
      'input[id*="address" i]',
      'input[placeholder*="address" i]',
    ],
    labelPatterns: ['address', 'full address', 'residential address', 'current address', 'permanent address', 'mailing address'],
    type: 'text',
  },

  // ── Social / Online profiles ───────────────────────────────────────────────────
  {
    key: 'linkedin',
    selectors: [
      'input[formcontrolname*="linkedin" i]',
      'input[name*="linkedin" i]',
      'input[id*="linkedin" i]',
      'input[placeholder*="linkedin" i]',
    ],
    labelPatterns: ['linkedin', 'linkedin url', 'linkedin profile'],
    type: 'text',
  },
  {
    key: 'github',
    selectors: [
      'input[formcontrolname*="github" i]',
      'input[name*="github" i]',
      'input[id*="github" i]',
      'input[placeholder*="github" i]',
    ],
    labelPatterns: ['github', 'github url', 'github profile', 'github username'],
    type: 'text',
  },
  {
    key: 'twitter',
    selectors: [
      'input[formcontrolname*="twitter" i]',
      'input[name*="twitter" i]',
      'input[id*="twitter" i]',
      'input[placeholder*="twitter" i]',
      'input[formcontrolname*="x_profile" i]',
      'input[name*="x_handle" i]',
    ],
    labelPatterns: ['twitter', 'twitter url', 'twitter profile', 'twitter handle', 'x (twitter)', 'x profile'],
    type: 'text',
  },
  {
    key: 'instagram',
    selectors: [
      'input[formcontrolname*="instagram" i]',
      'input[name*="instagram" i]',
      'input[id*="instagram" i]',
      'input[placeholder*="instagram" i]',
    ],
    labelPatterns: ['instagram', 'instagram url', 'instagram profile', 'instagram handle'],
    type: 'text',
  },
  {
    key: 'leetcode',
    selectors: [
      'input[formcontrolname*="leetcode" i]',
      'input[name*="leetcode" i]',
      'input[id*="leetcode" i]',
      'input[placeholder*="leetcode" i]',
    ],
    labelPatterns: ['leetcode', 'leetcode url', 'leetcode profile', 'leetcode username'],
    type: 'text',
  },

  // ── Professional fields ────────────────────────────────────────────────────────
  {
    key: 'currentCompany',
    selectors: [
      'input[formcontrolname*="company" i]',
      'input[formcontrolname*="employer" i]',
      'input[formcontrolname*="organization" i]',
      'input[name*="company" i]',
      'input[name*="employer" i]',
      'input[id*="company" i]',
      'input[placeholder*="company" i]',
      'input[placeholder*="employer" i]',
      'input[placeholder*="organization" i]',
      'input[placeholder*="current company" i]',
    ],
    labelPatterns: ['company', 'current company', 'employer', 'organization', 'current employer'],
    type: 'text',
  },
  {
    key: 'totalExperience',
    selectors: [
      'input[formcontrolname*="experience" i]',
      'input[formcontrolname*="exp" i]',
      'input[name*="experience" i]',
      'input[id*="experience" i]',
      'input[placeholder*="experience" i]',
      'input[placeholder*="years of experience" i]',
    ],
    labelPatterns: ['total experience', 'experience (years)', 'years of experience', 'total exp'],
    type: 'text',
  },
  {
    key: 'currentCTC',
    selectors: [
      'input[formcontrolname*="currentCtc" i]',
      'input[formcontrolname*="current_ctc" i]',
      'input[formcontrolname*="currentSalary" i]',
      'input[name*="currentctc" i]',
      'input[name*="currentsalary" i]',
      'input[id*="currentctc" i]',
      'input[placeholder*="current ctc" i]',
      'input[placeholder*="current salary" i]',
    ],
    labelPatterns: ['current ctc', 'current salary', 'current package', 'ctc (current)'],
    type: 'text',
  },
  {
    key: 'expectedCTC',
    selectors: [
      'input[formcontrolname*="expectedCtc" i]',
      'input[formcontrolname*="expected_ctc" i]',
      'input[formcontrolname*="expectedSalary" i]',
      'input[name*="expectedctc" i]',
      'input[name*="expectedsalary" i]',
      'input[id*="expectedctc" i]',
      'input[placeholder*="expected ctc" i]',
      'input[placeholder*="expected salary" i]',
    ],
    labelPatterns: ['expected ctc', 'expected salary', 'expected package', 'ctc (expected)'],
    type: 'text',
  },
  {
    key: 'noticePeriod',
    selectors: [
      'input[formcontrolname*="notice" i]',
      'input[name*="notice" i]',
      'input[id*="notice" i]',
      'input[placeholder*="notice period" i]',
      'input[placeholder*="notice" i]',
    ],
    labelPatterns: ['notice period', 'notice (days)', 'serving notice'],
    type: 'text',
    alsoSelect: true,
  },

  // ── Extra fields ──────────────────────────────────────────────────────────────
  {
    key: 'skills',
    selectors: [
      'textarea[formcontrolname*="skill" i]',
      'textarea[name*="skill" i]',
      'textarea[placeholder*="skill" i]',
      'input[formcontrolname*="skill" i]',
      'input[name*="skill" i]',
      'input[placeholder*="skill" i]',
    ],
    labelPatterns: ['skills', 'key skills', 'technical skills'],
    type: 'textarea',
  },
  {
    key: 'coverLetter',
    selectors: [
      'textarea[formcontrolname*="cover" i]',
      'textarea[formcontrolname*="message" i]',
      'textarea[name*="cover" i]',
      'textarea[name*="message" i]',
      'textarea[placeholder*="cover letter" i]',
      'textarea[placeholder*="message" i]',
      'textarea[placeholder*="tell us" i]',
      'textarea[placeholder*="about yourself" i]',
    ],
    labelPatterns: ['cover letter', 'message', 'tell us about yourself', 'additional information'],
    type: 'textarea',
  },
];

// Resume field detection
const RESUME_SELECTORS = [
  'input[type="file"][formcontrolname*="resume" i]',
  'input[type="file"][name*="resume" i]',
  'input[type="file"][id*="resume" i]',
  'input[type="file"][accept*="pdf" i]',
  'input[type="file"]',
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function isVisible(el) {
  if (!el) return false;
  const style = window.getComputedStyle(el);
  if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') return false;
  const rect = el.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
}

/**
 * Finds an input associated with a label containing the given text.
 */
function findByLabel(text) {
  const labels = document.querySelectorAll('label, .label, [class*="label"], .form-label, .control-label');
  for (const label of labels) {
    if (label.textContent.trim().toLowerCase().includes(text.toLowerCase())) {
      // Try "for" attribute
      if (label.htmlFor) {
        const el = document.getElementById(label.htmlFor);
        if (el && isVisible(el)) return el;
      }
      // Try sibling or child input
      const input = label.querySelector('input, textarea, select') ||
        label.nextElementSibling?.querySelector?.('input, textarea, select') ||
        label.nextElementSibling;
      if (input && isVisible(input)) return input;
      // Try parent container
      const parent = label.closest('.form-group, .form-field, .field, [class*="field"], [class*="input"], .input-group, .ng-star-inserted');
      if (parent) {
        const el = parent.querySelector('input, textarea, select');
        if (el && isVisible(el)) return el;
      }
    }
  }
  return null;
}

/**
 * Finds a form element using selectors then label fallback.
 */
function findField(fieldDef) {
  // Try direct selectors
  for (const sel of fieldDef.selectors) {
    try {
      const el = document.querySelector(sel);
      if (el && isVisible(el)) return el;
    } catch (_) { /* ignore invalid selector */ }
  }
  // Try label-based
  for (const text of fieldDef.labelPatterns) {
    const el = findByLabel(text);
    if (el) return el;
  }
  // If alsoSelect, try select elements too
  if (fieldDef.alsoSelect) {
    const selects = document.querySelectorAll('select');
    for (const sel of selects) {
      const label = sel.closest('.form-group, .field, [class*="field"]')?.querySelector('label, .label');
      if (label) {
        const labelText = label.textContent.trim().toLowerCase();
        if (fieldDef.labelPatterns.some(p => labelText.includes(p.toLowerCase()))) {
          if (isVisible(sel)) return sel;
        }
      }
    }
  }
  return null;
}

/**
 * Fills a text input or textarea with a value, triggering framework events.
 */
function fillTextInput(el, value) {
  el.focus();
  el.click();

  // Use React's internal setter if available (for controlled inputs)
  const proto = el.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
  const nativeSetter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;

  if (nativeSetter) {
    nativeSetter.call(el, value);
  } else {
    el.value = value;
  }

  // Fire events that frameworks listen to (React, Angular, Vue)
  el.dispatchEvent(new Event('input',  { bubbles: true, cancelable: true }));
  el.dispatchEvent(new Event('change', { bubbles: true, cancelable: true }));
  el.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true }));
  el.dispatchEvent(new Event('blur',   { bubbles: true }));
}

/**
 * Fills a select element by matching the value or option text.
 */
function fillSelect(el, value) {
  const lower = String(value).toLowerCase();
  for (const opt of el.options) {
    if (opt.value.toLowerCase() === lower || opt.text.toLowerCase().includes(lower)) {
      el.value = opt.value;
      el.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    }
  }
  return false;
}

/**
 * Attaches a file to a file input from base64 data.
 */
function fillFileInput(el, base64Data, fileName, mimeType) {
  try {
    const byteString = atob(base64Data.split(',')[1] || base64Data);
    const byteArr = new Uint8Array(byteString.length);
    for (let i = 0; i < byteString.length; i++) {
      byteArr[i] = byteString.charCodeAt(i);
    }
    const file = new File([byteArr], fileName, { type: mimeType || 'application/pdf' });
    const dt = new DataTransfer();
    dt.items.add(file);
    el.files = dt.files;
    el.dispatchEvent(new Event('change', { bubbles: true }));
    el.dispatchEvent(new Event('input',  { bubbles: true }));
    return true;
  } catch (err) {
    console.warn('[Job Autofill] Resume upload failed:', err);
    return false;
  }
}

// ─── Main autofill logic ──────────────────────────────────────────────────────

function runAutofill(profile) {
  let filled = 0;
  const skipped = [];

  // --- Text/Textarea/Select fields ---
  for (const fieldDef of FIELD_MAP) {
    // Resolve value: computed (virtual field) or stored profile key
    const value = fieldDef.computed ? fieldDef.computed(profile) : profile[fieldDef.key];
    if (!value) continue;

    const el = findField(fieldDef);
    if (!el) {
      skipped.push(fieldDef.key);
      continue;
    }

    if (el.tagName === 'SELECT') {
      if (fillSelect(el, value)) filled++;
      else skipped.push(fieldDef.key);
    } else {
      fillTextInput(el, value);
      filled++;
    }
  }

  // --- Resume ---
  if (profile.resumeData && profile.resumeName) {
    for (const sel of RESUME_SELECTORS) {
      const el = document.querySelector(sel);
      if (el) {
        const ok = fillFileInput(el, profile.resumeData, profile.resumeName, profile.resumeType);
        if (ok) { filled++; break; }
      }
    }
  }

  return { success: filled > 0, count: filled, skipped };
}

// ─── Apply button detection ───────────────────────────────────────────────────

function clickApplyButton() {
  const patterns = [
    'apply for this job',
    'apply now',
    'apply',
    'submit application',
    'start application',
  ];
  const buttons = document.querySelectorAll('button, a[role="button"], a.btn, .apply-btn, [class*="apply"]');
  for (const btn of buttons) {
    const text = btn.textContent.trim().toLowerCase();
    if (patterns.some(p => text.includes(p)) && isVisible(btn)) {
      btn.click();
      return true;
    }
  }
  return false;
}

function hasApplyForm() {
  const inputs = document.querySelectorAll('input[type="text"], input[type="email"], input[type="tel"], textarea');
  for (const inp of inputs) {
    if (isVisible(inp)) return true;
  }
  return false;
}

function waitForForm(timeout = 4000) {
  return new Promise(resolve => {
    if (hasApplyForm()) { resolve(true); return; }

    const interval = 200;
    let elapsed = 0;
    const timer = setInterval(() => {
      elapsed += interval;
      if (hasApplyForm()) { clearInterval(timer); resolve(true); }
      else if (elapsed >= timeout) { clearInterval(timer); resolve(false); }
    }, interval);
  });
}

// ─── Event listener ───────────────────────────────────────────────────────────

window.addEventListener('job-autofill', async (e) => {
  const profile = e.detail;

  let formFound = hasApplyForm();

  if (!formFound) {
    const clicked = clickApplyButton();
    if (clicked) {
      formFound = await waitForForm(5000);
    }
  }

  if (!formFound) {
    window.dispatchEvent(new CustomEvent('job-autofill-result', {
      detail: {
        success: false,
        count: 0,
        message: 'No form found on this page. Open the apply form first, then try again.',
      },
    }));
    return;
  }

  // Small delay to let Angular/React/Vue settle after form opens
  await new Promise(r => setTimeout(r, 600));

  const result = runAutofill(profile);

  window.dispatchEvent(new CustomEvent('job-autofill-result', { detail: result }));
}, { once: false });

console.log('[Job Autofill] Content script loaded and ready.');
