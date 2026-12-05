# Google Sheets & Apps Script Setup Guide (NP BOT HUB)

NP BOT HUB uses a shared **Google Sheet** accessed through a **Google Apps Script Web App** for the public Telegram Bot Directory and community bot submissions. User profiles, preferences, favorites, and browsing history remain 100% browser-local in `localStorage`.

## 1. Sheet Tab (`Bots`)

When `docs/google-apps-script/Code.gs` runs, it opens the spreadsheet configured in `SPREADSHEET_ID` via `SpreadsheetApp.openById()` and automatically creates the `Bots` tab if missing with Row 1 headers (`A1` through `M1`):

`id | name | slug | telegram_username | description | category | image_url | features | tags | website_url | submitted_by | created_at | status`

- New submissions from the website are saved with `status: "published"` so they go live immediately in the shared directory.
- You can optionally change `status` to `featured` to highlight a bot on the homepage, or `pending` to temporarily hide an entry.

## 2. Configure Apps Script & Deploy as a Web App

1. Open **script.google.com** (or **Extensions -> Apps Script** inside your Google Sheet).
2. Replace `Code.gs` with the complete contents of `docs/google-apps-script/Code.gs`.
3. Open **Project Settings -> Script properties** and add:
   - `SPREADSHEET_ID` = your Google Spreadsheet ID (the segment between `/d/` and `/edit` in the Google Sheet URL)
4. Click **Deploy -> New deployment -> Web app** (or **Deploy -> Manage deployments -> Edit** to update an existing deployment):
   - **Execute as**: `Me`
   - **Who has access**: `Anyone` *(required so browser and server API requests return JSON instead of redirecting to a Google sign-in page)*
5. Authorize the script permissions when prompted and copy the `/exec` Web App URL.

## 3. Environment Configuration

Set the deployed Web App `/exec` URL in your `.env` (gitignored) or hosting environment variables:
- `APPS_SCRIPT_URL`: Used by `server.ts` (`/api/bots`)
- `VITE_APPS_SCRIPT_URL`: Used by the Vite frontend and `scripts/generate-seo.mjs`
