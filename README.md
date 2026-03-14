# Keka Job Autofill — Chrome Extension

Auto-fills Keka job application forms at `hr.keka.com` with your saved profile data.

## Setup

### 1. Generate icons (one-time)
Open `icons/generate-icons.html` in Chrome → click the 3 download buttons → save the files into the `icons/` folder as `icon16.png`, `icon48.png`, `icon128.png`.

### 2. Load the extension in Chrome
1. Go to `chrome://extensions`
2. Enable **Developer mode** (top-right toggle)
3. Click **Load unpacked**
4. Select this folder (`keka/`)

### 3. Save your profile
Click the extension icon → **Settings** → fill in your details → **Save Settings**.
Upload your resume in the **Resume** tab.

### 4. Autofill
1. Visit any Keka job page (e.g. `https://hr.keka.com/careers/jobdetails/...`)
2. Click **"Apply for this job"** to open the apply form
3. Click the extension icon → **Auto Fill Form**

The extension will fill all detected fields automatically.

## File Structure

```
keka/
├── manifest.json       # Extension config (MV3)
├── popup.html/css/js   # Extension popup
├── options.html/css/js # Settings page
├── content.js          # Form detection & autofill logic
└── icons/              # Extension icons (generate first)
```

## What gets filled

| Field | Detected by |
|---|---|
| First Name | name, id, placeholder, label |
| Last Name | name, id, placeholder, label |
| Email | type="email", name, placeholder |
| Phone | type="tel", name, placeholder |
| LinkedIn URL | name, placeholder, label |
| Current Company | name, placeholder, label |
| Current Location | name, placeholder, label |
| Total Experience | name, placeholder, label |
| Current CTC | name, placeholder, label |
| Expected CTC | name, placeholder, label |
| Notice Period | name, placeholder, label, select |
| Skills | name, placeholder, label |
| Cover Letter | name, placeholder, label |
| Resume | file input (auto-attached) |
