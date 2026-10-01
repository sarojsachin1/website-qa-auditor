# 🔍 Website QA Auditor

[![Node.js](https://img.shields.io/badge/Node.js-18%2B-brightgreen.svg?logo=node.js)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express-5.x-lightgrey.svg?logo=express)](https://expressjs.com/)
[![Playwright](https://img.shields.io/badge/Playwright-Automated_Testing-blueviolet.svg?logo=playwright)](https://playwright.dev/)
[![License: ISC](https://img.shields.io/badge/License-ISC-blue.svg)](LICENSE)

An automated website quality assurance and performance auditor built with **Playwright**, **Node.js**, and **Express**. It analyzes any website in real-time, detecting broken assets, console errors, unminified resources, accessibility/structural markup issues, and network performance bottlenecks.

---

## ✨ Features

- **🌐 Interactive Web Dashboard**: Modern, clean dashboard to initiate audits and view real-time visual summaries.
- **⚡ Playwright Headless & Headed Scanning**: Emulates real browser environments (Chromium) to capture full client-rendered DOM, network traffic, and console messages.
- **🔗 Broken Link & 404 Detection**: Automatically records and logs all broken resources (images, scripts, stylesheets, APIs).
- **🎨 CSS Analysis**:
  - Calculates line count, whitespace ratio, and average line length.
  - Automatically identifies minified vs. unminified stylesheets.
  - Flags large CSS bundles (> 250 KB).
- **📜 JavaScript Analysis**:
  - Checks script tag placement (`<head>` vs. `<body>`, bottom of page).
  - Evaluates JavaScript minification status.
  - Inspects fetch performance with timeout safeguards.
- **🏷️ Markup Integrity & SEO**:
  - Identifies empty `href` links (excluding intentional `#` action links/dropdowns).
  - Identifies missing `src` images (with smart handling of data-URIs and lazy-loading `data-src`).
- **📊 Network & Response Breakdown**:
  - Total HTTP requests made.
  - Cumulative page transfer weight (in MB).
  - Detailed HTTP response code counters (200, 301, 302, 404, 500, etc.).
- **🚨 Console Error Logger**: Intercepts and flags all JavaScript runtime errors from the audited site.
- **💻 CLI Runner**: Run audits directly from your command line terminal.

---

## 📁 Repository Structure

```
website-auditor/
├── .env.example          # Environment variable template
├── .gitattributes        # Cross-platform line ending normalization
├── .gitignore            # Git exclusion rules (node_modules, logs, etc.)
├── index.js              # Command-line (CLI) audit script
├── package.json          # Project dependencies and npm scripts
├── package-lock.json     # Locked dependency tree
├── server.js             # Express API server for Web UI
├── README.md             # Project documentation
└── ui/                   # Frontend assets & core auditor engine
    ├── index.html        # Auditor dashboard view
    ├── style.css         # Dashboard styling
    ├── script.js         # Frontend fetch logic & DOM rendering
    └── auditor/          # Core backend audit engine
        ├── auditor.js    # Browser orchestrator & page collector
        ├── cssAnalyzer.js# CSS inspector & minification detector
        └── jsAnalyzer.js # JS inspector & placement analyzer
```

---

## 🚀 Quick Start

### 1. Prerequisites
Ensure you have [Node.js](https://nodejs.org/) (version 18 or newer) installed.

### 2. Clone the Repository
```bash
git clone https://github.com/sarojsachin1/website-qa-auditor.git
cd website-qa-auditor
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Install Playwright Chromium Browser
Playwright requires browser binaries to operate:
```bash
npx playwright install chromium
```

---

## 🛠️ Usage

### Option A: Web Dashboard (Recommended)

1. **Start the server**:
   ```bash
   npm start
   ```
   *(For development with auto-restart on Node 18+: `npm run dev`)*

2. **Open the browser**:
   Navigate to [http://localhost:3000](http://localhost:3000)

3. Enter any website URL (e.g. `https://example.com`) and click **Start Audit**.

---

### Option B: Command-Line Interface (CLI)

Run an audit directly from your terminal:

```bash
# Audit default website
npm run audit:cli

# Or specify any target URL:
node index.js https://example.com
```

---

## ⚙️ Environment Variables

Copy `.env.example` to `.env` (optional):
```bash
cp .env.example .env
```

| Variable   | Default | Description |
|------------|---------|-------------|
| `PORT`     | `3000`  | Port for the Express server to listen on |
| `HEADLESS` | `false` | Run browser in headless mode (`true` or `false`) |

---

## 📡 API Reference

### `POST /audit`
Initiates a comprehensive website audit.

#### Request Body
```json
{
  "url": "https://example.com"
}
```

#### Response (`200 OK`)
```json
{
  "success": true,
  "url": "https://example.com",
  "totalRequests": 42,
  "totalPageSize": "1.85 MB",
  "domCount": 512,
  "emptyHrefCount": 2,
  "emptyHrefLinks": [...],
  "emptySrcCount": 0,
  "emptySrcImages": [],
  "brokenAssetCount": 0,
  "brokenAssets": [],
  "responseCodes": {
    "200": 39,
    "304": 3
  },
  "consoleErrors": [],
  "cssAnalysis": {
    "totalCSS": 4,
    "cssFiles": [...]
  },
  "jsAnalysis": {
    "totalJS": 6,
    "jsFiles": [...]
  }
}
```

---

## 📄 License

This project is licensed under the [ISC License](LICENSE).
