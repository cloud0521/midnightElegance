# Midnight Elegance Google Sheets RSVP

The default RSVP destination is the private [Midnight Elegant response tab](https://docs.google.com/spreadsheets/d/1e0vA7TKsnaSTS7raOC6jN5r4Hv2zt180TR2Qy7USlaA/edit?gid=0#gid=0). Responses use one row per guest with a shared submission ID. The first confirmed response initializes the Timestamp, Full Name, Attendance, Submission ID, and Message headers if the tab is empty.

1. In the spreadsheet, open **Extensions → Apps Script** and save the contents of [Code.gs](google-apps-script/Code.gs) in its editor.
2. Generate a private secret with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Store it as `RSVP_PROXY_SECRET` in **Project Settings → Script properties**.
3. Run `authorizeSpreadsheetAccess` from the editor and approve the Google Sheets permission. Deploy the script as a **Web app**, executed as the spreadsheet owner, with access set to **Anyone**. The endpoint rejects requests without a valid server signature. Keep the spreadsheet sharing private.
4. Copy the deployment URL ending in `/exec`. Set `RSVP_APPS_SCRIPT_URL`, the matching `RSVP_PROXY_SECRET`, and `RSVP_MAX_GUESTS=1` in your gitignored `.env.local` or in the production host's server environment. Keep the guest limit aligned with the wedding configuration. Never prefix the secret with `VITE_`.
5. Restart Vite locally or redeploy on Vercel so the variables are loaded. Production needs a server route for `api/rsvp.js`. Uploading only the static `dist` directory will not run that route.

The invitation reports submission success only after Apps Script confirms it saved the RSVP. The project retains the legacy Supabase provider as an explicit deployment option, and Sheets records are managed in the spreadsheet.
