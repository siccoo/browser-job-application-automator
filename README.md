# Job Application Automator — Chrome Extension + Playwright Demo

A small portfolio project It demonstrates the core browser-automation concepts requested in the advertisement without pretending to be a production job-application bot.

## What it demonstrates

- Chrome Extension Manifest V3
- React + TypeScript popup UI
- Content-script based DOM inspection
- Intelligent form-field classification
- Programmatic form filling with native `input` / `change` events
- Chrome storage for candidate profile and application state
- Background service worker messaging
- Authentication/profile-field categories ready to extend
- Playwright browser testing
- CI/CD-ready npm scripts
- Safe workflow: fill first, review, then submit manually

## Architecture

```text
Chrome Extension
├── Popup (React + TypeScript)
│   ├── Candidate profile
│   ├── Analyze current page
│   └── Fill application form
├── Content Script
│   ├── DOM inspection
│   ├── Field classification
│   └── Form automation
├── Background Service Worker
│   └── Storage/bootstrap + messaging
└── Playwright
    └── Browser workflow tests
```

## Run locally

```bash
npm install
npm run build
```

Then open `chrome://extensions`, enable **Developer mode**, choose **Load unpacked**, and select the `dist` folder.

Open a normal job application page and click the extension icon.

## Tests

```bash
npm test
```

## Important portfolio note

This is intentionally a focused demonstration rather than a fully automated job-submission service. It does not bypass CAPTCHAs, anti-bot controls, authentication protections, or website security mechanisms. A production implementation should respect each site's terms, privacy requirements, and user consent.

## Why this is relevant to FastApply

The project maps directly to the advertised requirements: Chrome extensions, browser automation workflows, JavaScript/TypeScript, browser APIs, DOM manipulation, authentication/form handling, browser events, React, and Playwright-based testing.

## AI-ready matching

The current job-fit scorer is deterministic and runs locally. It is intentionally designed as an AI-ready seam: a production version can send normalized job text to a secure backend that uses an LLM or embeddings for semantic matching and explanations. No provider secret belongs in the extension.

## Suggested GitHub repository name

**browser-job-application-automator**

This repository intentionally uses generic product language.

## AI-ready job matching

The extension includes a deterministic local job-fit scorer using signals such as JavaScript, TypeScript, React, Chrome Extensions, Playwright, browser automation, DOM, APIs, testing and AI. It is deliberately provider-neutral: a production implementation should send normalized job text to a secure backend for LLM/embedding-based semantic matching rather than shipping an API key in the extension.
