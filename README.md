# Midnight Elegance

A single-scroll Dreamz Invites wedding invitation with an editorial portrait cover, a live countdown, and a Google Sheets RSVP workflow. The project ships with the existing Eve & Ray sample wedding content and media.

## Preview and build

```powershell
npm ci
npm run dev
npm run lint
npm run build
npm run preview
```

The invitation uses `src/data/wedding.ts` for couple names, date and timezone offset, locations, notes, RSVP rules and gallery media. `src/data/midnight.js` holds the supporting story copy, image references, attire guidance, and optional film. Replace the sample files and update those references for each client. Keep the date, location, and RSVP deadline consistent. Set the attendance options and reserved seats per wedding. The existing submission RPC accepts 1–10 guests.

The opening scripture lives in `src/data/midnight.js`. Edit its lines, citation, and `readingMs` to adjust the reading time after the entrance animation.

## Live RSVP in Google Sheets

The default guest submission path writes to the [Midnight Elegant tab](https://docs.google.com/spreadsheets/d/1e0vA7TKsnaSTS7raOC6jN5r4Hv2zt180TR2Qy7USlaA/edit?gid=0#gid=0). See [Google Sheets setup](RSVP_SETUP.md) for the Apps Script deployment, private environment variables, and hosting requirements.

## Legacy Supabase RSVP and dashboard

To keep using the Supabase submission path, set `VITE_RSVP_PROVIDER=supabase` in `.env.local`. Set the Supabase project URL, its publishable key, and the wedding slug. The default slug is `midnight-elegance`. Use the existing Dreamz RSVP schema through `20260809_prevent_duplicate_rsvps.sql`. For a current shared database, register this wedding with the Midnight Elegance migration or create the client wedding record with the appropriate slug. For a fresh project, apply the supplied migrations in order. Provision the wedding owner using the existing `configure_wedding_owner(p_wedding_slug, p_username, p_password)` database function from a trusted admin environment.

Open `/#dashboard` directly to sign in as the wedding owner. The dashboard uses the existing authenticated RPC, supports search and response filters, and can export CSV or review duplicate names. Declines contribute zero to the attendance total. The dashboard excludes flagged duplicates from the confirmed headcount until the owner resolves them. RSVP submissions with additional attendee names store those names alongside the optional message for compatibility with existing deployments.

The legacy dashboard reads the Supabase project only. Google Sheets submissions are managed from the response tab. Use a dedicated test wedding when validating the deployment.

## Deployment and sharing

Deploy the `dist` directory. Private client builds include `noindex, nofollow`. If the wedding page itself needs access control, configure it on the host. For a public template showcase, set `MIDNIGHT_VISIBILITY=showcase`, its absolute HTTPS `MIDNIGHT_CANONICAL_URL`, and an optional approved HTTPS `MIDNIGHT_SOCIAL_IMAGE_URL`. Use sample wedding content for that showcase.

When commissioning a custom cover or social image, use an approved photograph of the couple as reference. Compose a landscape editorial portrait with both faces inside the central half of the frame, soft side lighting, dark navy or muted neutral surroundings, and room at lower right for a thin gold botanical accent. Avoid baked-in type, stars across faces, and crushed skin tones. Export 704px and 1440px WebP variants for the site and a 1200×630 approved sharing crop for public metadata.


