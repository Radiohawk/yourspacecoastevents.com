# Your Space Coast Events: website

The public site for **yourspacecoastevents.com**, hosted free on GitHub Pages.
It's a single page (`index.html`) that reads three spreadsheets from the `data/` folder:

| File | What it holds | Where it comes from |
|---|---|---|
| `data/space_coast_events.csv` | Live music | The weekly scraper (space-coast-events-scraper), after review |
| `data/game-nights.csv` | Trivia, karaoke, bingo | Edited by hand |
| `data/happy-hours.csv` | Happy hours | Edited by hand |

The page hides past shows on its own and removes duplicates, so an older file still works.

## Weekly update (about 2 minutes)

Scraped events are never published automatically. A person reviews every update first.

1. Friday morning the scraper runs. Open its **Actions** tab, then the latest run, and download the `space-coast-events-NN` file.
2. Unzip it and do the usual review (`scrape_log.json`, `flagged_for_review.csv`, a spot-check of `space_coast_events.csv`, a glance at `rejected_events.csv`). Fix or delete any rows in `space_coast_events.csv` that are wrong.
3. In **this** repository, open the `data` folder, choose **Add file → Upload files**, drop in your reviewed `space_coast_events.csv` (same name, so it replaces the old one), and click **Commit changes**.
4. The site updates within a minute or two.

To hide a single show without deleting it, set its `Approved` column to `False`.

## Editing game nights and happy hours

Open the CSV in GitHub and click the pencil icon, or edit it in Excel or Google Sheets and upload it the same way. Keep the header row unchanged.

- `game-nights.csv` columns: Full Address, Event Name, Venue, Day of Week, Day Order (Mon=1 to Sun=7), Time, Approved, Event Link, Category (Trivia, Karaoke or Bingo)
- `happy-hours.csv` columns: Venue, Full Address, When, Deal, Link

## Domain setup (one time)

At your domain registrar's DNS settings for `yourspacecoastevents.com`:

- Replace the root (`@`) **A** records with these four GitHub Pages addresses:
  `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
- Set `www` to a **CNAME** pointing to `radiohawk.github.io`
- **Do not touch the MX records.** They carry your email.

Then in this repository go to **Settings → Pages**, set the source to the `main` branch at `/ (root)`, confirm the custom domain reads `yourspacecoastevents.com`, and turn on **Enforce HTTPS** once it becomes available (that can take up to a day).

## Submit an event

The **Submit an event** button opens the existing Google Form. Responses keep arriving in that form's Google Sheet.

## The installable app

The site is also an installable web app (no app store needed). People tap **Get the app** on the site:
on Android/Chrome it installs straight away; on iPhone it shows the "Share → Add to Home Screen" steps.

- `manifest.webmanifest` sets the app's name, colors and icons (in `icons/`, made from the logo).
- `sw.js` saves the pages on the phone so the app opens instantly and works offline. Event lists in
  `data/` are always fetched fresh first, so **weekly CSV uploads need nothing extra**.
- If you change `index.html` or the images, bump `VERSION` at the top of `sw.js` so phones pick up the change.

## Featured banner (promoted businesses)

The "Featured venues" logo strip under the menu scrolls through every row in `data/promos.csv`:

| Column | What to put |
|---|---|
| Business | Name shown in bold (e.g. `Squid Lips`) |
| Message | Short caption under the logo, e.g. `Palm Bay · Live music` (keep it under ~28 characters) |
| Link | Where a tap goes: `https://…`, `mailto:…` or `tel:…` (optional) |
| Logo | `https://…` address of the venue's logo image. Shown on a white card; if it fails to load, the name shows instead. Leave blank for a text-only card (used for the dashed "Your logo here" card). |
| Start Date / End Date | `YYYY-MM-DD`. Leave blank for no limit. The promo shows only between these dates. |
| Active | `Yes` to show, `No` to pause |

If no rows are active, the banner disappears. Taps are counted in Umami as the `promo-click` event (with the business name), so you can show sponsors how many people clicked.

## Master Event List (your own database)

Google Sheet **"Space Coast Events - Master Event List"** (garyh@yourspacecoastevents.com Drive):

- **Form Responses 1**: filled automatically by the "Submit an event" Google Form. Don't edit.
- **Submissions**: the same submissions, with an **Approved** checkbox. Tick it and the event goes live.
- **Master List**: add your own events here (Name, Venue, Full Address, Date, Start Time, Link). Tick **Approved** to publish.
- **Published**: built automatically from approved rows. Only this tab is published to the web (as CSV).

The site loads the Published tab on every visit alongside the weekly scrape (duplicates are merged).
When the Master List has any show for a venue on a given day, the scraped shows for that venue and day are
hidden, so a venue's own calendar always wins. Type the venue name the same way the scrape does
(e.g. "Cadillac Cove", "Tide & Tonic"); "The", "&"/"and" and punctuation are ignored when matching.
Google refreshes the published CSV within about 5 minutes of a change.


## Pick to Click (featured shows)

Add a row to the **Picks** tab of the Master Event List sheet: Date (e.g. 12/12, or "Every Thursday" for a weekly show),
Act (as it appears on the site), and optionally Venue (to pick one show when a band
plays twice that day) and "Why we like it" (a short line shown with the pick).
Matching shows get a "Pick to Click" badge and highlight in the listings, and the
next six picks appear at the top of the Live music section. Only the Picks and
Published tabs are published to the web. Clicks are counted in Umami as "pick-click".

**Pick buttons (admin mode).** Open the site once with `?admin=<key>` on a device
(Gary has the link) to show a "🎯 Pick" button on every show there; tap to add or
remove a pick. The button calls the "Pick to Click API" Google Apps Script bound to
the Master Event List sheet, which checks the key and writes to the Picks tab. The key
lives only in that script and on Gary's devices; `?admin=off` turns admin mode off.

**Venue websites.** Each show's "Website" button opens the venue's own site from
the sheet's "Venues" tab (published, gid 12333776; columns Venue, Address, Website),
with `data/venue-sites.csv` as a backup copy (the sheet wins); it never links to the listing site
the show was scraped from. Matching is by venue name, then by street number + ZIP.
A Facebook link shows as "Facebook". A venue with no row shows only "Map" — the Thursday
scheduled task adds rows to the Venues tab for new venues.

**New-event emails with an Approve button.** When someone submits the form, the
"Pick to Click API" Apps Script (trigger: on form submit) emails Gary the details
with an Approve button. The button opens `approve.html?r=<row>&s=<signature>`, which
POSTs to the script; the script checks the signature (row + submission timestamp,
signed with the private key) and ticks Approved in the Submissions tab (column G).
`approve.html` holds no secrets and is noindex.

**Android app (Google Play).** The Play listing "Your Space Coast Events"
(package `com.yourspacecoastevents.com`, Hawkins Horizons LLC account) is being
replaced with a Trusted Web Activity that opens this site full screen.
`.well-known/assetlinks.json` holds Play App Signing's SHA-256 fingerprint so the
app opens without a browser bar. Don't remove it.

**My shows, calendar, share, near me.** Each show row has ♡ (save to "My shows",
kept in the visitor's browser), 📅 (Google Calendar on Android, an .ics file
elsewhere) and ⤴ (phone share sheet; link is `/?show=<id>`, which opens that show).
"📍 Near me" sorts each day by distance using `data/venue-geo.csv` (Lat/Lng per
venue; Precision "town" means only the town centre was found). Unknown venues use
their town's average position.

## Cancelled shows

If a band or venue says a listed show is off, add a line to `data/cancelled.csv` (Act, Venue, Date as YYYY-MM-DD, Note). The site hides that show even if a source it scrapes still lists it.
