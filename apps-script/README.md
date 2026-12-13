# Enquiry emails (Google Apps Script)

The website is static (GitHub Pages), so it can't send email by itself. The enquiry form posts to a
small Google Apps Script web app (`enquiry.gs`), which emails the enquiry to `info@ariveyaglobal.in`
from the Google account that deploys it. No passwords are stored anywhere.

Until the web app URL is added to the form, the form keeps its old behaviour (opens an email draft).

## One-time setup (about 5 minutes)

1. Sign in to Google as **ariveyaglobal@gmail.com** and open <https://script.google.com>.
2. **New project**. Name it `AriVeya enquiry mailer`.
3. Delete the sample code in `Code.gs` and paste in the whole of `enquiry.gs`. Save (⌘S).
   Then open **appsscript.json** in the file list (if it's hidden: ⚙️ Project Settings → tick
   **Show "appsscript.json" manifest file in editor**), replace its contents with this folder's
   `appsscript.json`, and save. It declares the send-email permission so Google asks for it in step 4.
4. In the function dropdown at the top choose **testSend**, then **Run**.
   - Google asks for permission: **Review permissions** → choose the account → **Advanced** →
     **Go to AriVeya enquiry mailer (unsafe)** → **Allow**. ("Unsafe" only means Google hasn't reviewed
     your own private script.)
   - A test email should arrive at info@ariveyaglobal.in.
5. **Deploy → New deployment** → gear icon → **Web app**:
   - Description: `website form`
   - Execute as: **Me**
   - Who has access: **Anyone**
   - **Deploy**, then copy the **Web app URL** (ends in `/exec`).
6. Open the URL in a browser: you should see `{"ok":true,"service":"AriVeya enquiry mailer"}`.
7. Put the URL in `dist/enquiry.html` on the form: `data-endpoint="https://script.google.com/macros/s/…/exec"`,
   then commit and push.

## Changing the script later

Edit the code, then **Deploy → Manage deployments → ✏️ Edit → Version: New version → Deploy**.
This keeps the same URL. (Creating a *new deployment* instead gives a new URL that the site doesn't know.)

## If website enquiries don't arrive

- The editor's **Run testSend** uses the latest saved code; the website uses the **deployed version**,
  which runs as the account that deployed it ("Execute as: Me"). Deploy while signed in as
  ariveyaglobal@gmail.com, and redeploy as a new version after every change.
- Open the web app URL and check it answers `{"ok":true,…}`.
- **Executions** (left sidebar) lists every `doPost` from the website, with errors.
- info@ariveyaglobal.in is GoDaddy mail; check its Junk folder. Throwaway addresses such as
  yopmail in the form's email field (used as Reply-To) are likely to be filtered.

## Options in `enquiry.gs`

- `TO`: where enquiries go.
- `SHEET_ID`: paste a Google Sheet's id to also log every enquiry as a row. Recommended: the row is written
  before the email is sent, so an enquiry is kept even if the email fails, and when the hourly or daily
  sending limit is reached the enquiry is still saved (marked "NOT emailed") and the visitor sees success.
  Create the sheet in the same Google account, copy the long id from its URL, paste it, save, run
  **testSend** once (Google asks for the new Sheets permission), then redeploy as a new version.
- `MAX_PER_HOUR`, `SAME_EMAIL_COOLDOWN_S`: spam limits. Free Gmail allows about 100 script emails a day.

## How it fits together

- `dist/enquiry.html`: the form, with `data-endpoint`, a hidden spam-trap field named `website`,
  and a status message area.
- `dist/site.js`: sends the form as `application/x-www-form-urlencoded` (no CORS preflight, which
  Apps Script can't answer), shows success or error, and falls back to an email draft if sending fails.
