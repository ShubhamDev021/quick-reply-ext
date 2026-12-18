# Quick Rephrase & Client Reply

A lightweight **Manifest V3** browser extension that opens as a full-height **right sidebar** in Chrome or Edge to rephrase your drafts or generate polished replies to client messages—no tab switching, no backend server required.

## What's New (v5 / v1.4)

- **Full-Height Right Sidebar:** Uses the native browser `sidePanel` API so it stays docked on the right side from top to bottom while you browse, switch tabs, or highlight text.
- **Custom Icons & Favicon:** Includes crisp `16x16`, `48x48`, and `128x128` PNG icons (indigo-to-teal rounded chat bubble with sparkle) in the toolbar, extensions page, and sidebar header.
- **Upgraded SaaS-Style UI:** Clean slate background, elevated white cards, subtle borders, focus rings, collapsible API key settings drawer with live **Saved / Not set** status, and quick **Paste** / **Clear** buttons.
- **Updated Button Palette:**
  - **Rephrase:** Indigo (`#4f46e5`)
  - **Draft Reply:** Royal Blue (`#2563eb`)
  - **Copy Output:** High-contrast Dark Slate (`#1e293b`), turning Emerald Green (`#059669`) on copy.
- **Current Gemini Model:** Uses **`gemini-3.5-flash-lite`** via the Gemini REST API (`v1beta/models/gemini-3.5-flash-lite:generateContent`), replacing the deprecated `gemini-2.5-flash` endpoint.

## Features

- **Direct Paste or Right-Click:** Paste text directly into the sidebar (or click **Paste**), or highlight text on any webpage, right-click it, and choose **Rephrase selected text** or **Draft reply to client message**.
- **Tone Control:** Switch between *Professional & Concise*, *Friendly & Warm*, *Assertive & Clear*, and *Apologetic & Reassuring*.
- **Local API Key Storage:** Your Gemini API key is stored locally in `chrome.storage.local` on your device.
- **Explicit Error Reporting:** Displays the exact HTTP status and API error message in the output box if a request fails, rather than hiding errors behind a generic message.
- **One-Click Copy:** Copy the generated output straight to your clipboard with instant **Copied!** visual feedback.

## Project Structure

```text
quick-reply-ext/
├── manifest.json       # Manifest V3 config with sidePanel & icon declarations
├── background.js       # Context menu setup and side panel trigger
├── sidepanel.html      # Full-height sidebar UI & styling
├── sidepanel.js        # Gemini API integration, settings, and clipboard actions
└── icons/
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

## Installation

1. Download and unzip `quick-reply-ext-v5.zip` (or clone this repository).
2. Open `chrome://extensions` (Chrome) or `edge://extensions` (Edge).
3. Toggle **Developer mode** ON (top right).
4. Click **Load unpacked** and select the `quick-reply-ext` folder.

## Setup

1. Go to [Google AI Studio API Keys](https://aistudio.google.com/api-keys) and sign in with your Google account.
2. Copy an existing API key or click **Create API key**.
3. Click the **Quick Rephrase & Client Reply** icon in your browser toolbar to open the right sidebar.
4. Click the **gear icon** (Settings) in the top right (it opens automatically if no key is saved), paste your key, and click **Save**.

## Usage

- **From the sidebar:** Click the extension icon, paste your draft or the client's message into the top box, choose a tone, and click **Rephrase** or **Draft Reply**.
- **From any webpage:** Highlight text, right-click it, and pick **Rephrase selected text** or **Draft reply to client message**. The sidebar opens (or updates live if already open) and starts generating automatically.
- Click **Copy Output** to copy the result.

## Troubleshooting

| Error | Fix |
| :--- | :--- |
| **`400 API_KEY_INVALID`** | Check for extra spaces/quotes around the key, or generate a new key in Google AI Studio. |
| **`403 PERMISSION_DENIED`** | Your key may be blocked/flagged or restricted on the free tier. Create a new key in a new Google Cloud project or link billing. |
| **`404` Model Not Found** | Confirm `sidepanel.js` points to `gemini-3.5-flash-lite` and reload the extension in `chrome://extensions`. |
| **Changes not taking effect** | Open `chrome://extensions` and click the circular reload icon on the extension card after editing files. |
