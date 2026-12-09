# Oyo State IT Officers Records Collation

Online register of IT officers in the Oyo State Public Service. Vanilla HTML, CSS and JavaScript. No build step. Hosted on Vercel (`vercel.json` sets security headers). Data goes to Supabase.

> **For anyone working on this repo (people and AI agents): read this file first, and update it in the same change as any code change.** If you change behaviour, structure, a rule, a table or a function, edit the matching section below before you finish. Keep it short and true. Add a line to "Change log" for every change.

## Pages and navigation
- `index.html` is the home page and **is the record form** (no landing or "Before you start" page; it was removed on purpose).
- Navbar (every page): **Guidelines** (`guidelines.html`), **Record** (`index.html`) and **Recover** (`recover.html`). The brand logo goes to `index.html`. On pages that use `js/site.js` the link of the current page is highlighted.
- `recover.html` is the Recover page (see "Recover a lost slip" below).
- Information pages: `guidelines.html`, `about.html`, `faq.html`, `news.html`, `library.html`, `contact.html`, `submission.html`. They share `css/pages.css` and `js/site.js`, which injects the header and footer. `index.html` has its own header markup; keep the two navbars identical.
- `acknowledgement-scratch.html` is a leftover scratch file, not linked from anywhere.
- Page content (contact details, news, circulars, downloads) is edited in `js/config.js`. The contact details there are still empty.
- When a CSS or JS file changes, bump its `?v=` number in the HTML so browsers reload it.

## Files
- `js/app.js` form sections and fields, validation, draft saving, navigation rules, Supabase submission, acknowledgement slip and PDF.
- `js/document-upload.js` the three document uploaders (Personal, Career, Qualifications).
- `js/site.js` shared header and footer, config-driven lists, contact details.
- `js/config.js` Supabase URL and public key, draft key, page content.
- `js/qrcode.js`, `js/crest-data.js` QR code and crest used on the slip and PDF.
- `js/slip.js` everything that draws the acknowledgement slip (`window.Slip`: `makePdf`, `buildPdf`, `slipDocName`, `longStamp`, `LEVEL_NAMES`, `MONTH_NAMES`, ...). Shared by the form (`index.html`) and the Recover page. Change the slip here, once.
- `js/recover.js` the Recover page: lookup, error messages, passport photo fetch for older records, inline A4 slip, download.
- `supabase/migrations/` SQL that the live database already has (see below).

## The form
Tabs: Personal Info, Career Info, Qualifications, ICT Skills, Review & Submit.

**No skipping ahead.** A tab can only be opened when every tab before it is complete (all required fields valid, and the passport photograph attached for Personal Info). Going back is always allowed. This applies to clicking tabs, the Next button, and reopening a saved draft (after the saved files have loaded, the form moves the officer back to the first incomplete tab if there is one). Submit also re-checks every section. Code: `sectionOk`, `firstIncomplete`, `goTo` in `js/app.js`.

**Drafts.** Answers are saved in the browser's localStorage under `DRAFT_KEY` as the officer types. **Attached files are also kept** in the browser's IndexedDB (`js/document-upload.js`), so a refresh or closing the page does not lose them. They stay on the device until Submit, are deleted after a successful submission, and expire after 7 days. They load asynchronously (`ready` promise), so any check that depends on files (such as the passport photo) must wait for it. Officers must use the same browser and device to continue. In private browsing, files stay in memory only.

**Last posting auto-fill.** "Last posting – MDA / organisation" copies Current MDA, and "Last posting – post / location" copies Department / Unit, and "Date of last posting" copies Date of present post / appointment, until the officer types in that box themselves. Clearing a box and leaving it makes it follow again. Code: `FOLLOW`, `followCurrent` in `js/app.js` `followDate` (same idea as the retirement date's manual flag). Clearing all three parts of the last posting date makes it follow again.

**Date years.** Year dropdowns only offer sensible years, and typed or restored values outside them are rejected. Past events (first appointment, confirmation, present post, last conversion/transfer, last promotion, last posting) run from 1975 to the current year and cannot be in the future. Expected next promotion runs from the current year to 4 years ahead. Change `FIRST_SERVICE_YEAR`, `NEXT_PROMO_YEARS_AHEAD` or `PAST_DATES` at the top of the date section in `js/app.js`. Date of birth keeps its own range. Expected retirement is calculated automatically and is deliberately left untouched by these rules.

**Academic panels.** The Qualifications tab opens with four academic panels, always open on load and with no close button: 1 Primary School Certificate (FSLC; level fixed to `Primary / FSLC`, institution and year required), 2 Secondary School Certificate (level fixed to SSCE / WAEC / NECO, required), 3 Higher institution qualification (officer picks OND to PhD, required), 4 NYSC Certificate (level fixed, required). All four panels show a "Required" tag. Any further panel is added with **Add academic qualification** (levels OND to PhD, or Other), is at the officer's discretion and has a **Close** button; closing deletes its entries. A saved draft keeps the panels that were open; drafts saved before the Primary panel existed get a blank primary row put in front on restore (now required like the others). Config: `min: 4` on the `academic` repeat, `ACAD_ROLES`, `HIGHER_LEVELS`, `PRIMARY` and the level handling in `addRow` in `js/app.js`; `Primary / FSLC` is also in `LEVEL_NAMES` in `js/slip.js`.

**Professional membership panel.** One panel is open on load so officers see they can fill it at any time (`openExtra: 1` on the `professional` repeat). It is a "soft" row (`applySoft`, `addRow(..., soft)` in `js/app.js`): while the whole panel is empty nothing is required and the asterisks are hidden; as soon as anything is typed, membership, professional body and year become required and the asterisks show. It has a **Close** button (all professional panels now say Close, not Remove); closing and then adding gives a normal strict panel. An empty professional panel is left out of the submitted record, and a blank saved one comes back as a soft panel.

**NYSC is not an academic certificate.** In the Qualifications uploader's category list the NYSC panel appears in its own group, "Your NYSC certificate" (type `nysc`, label "NYSC certificate – No. … (year)"), not under "Your academic qualifications". `qualLinked` in `js/app.js` does the split; the slip shows it as "NYSC certificate".

**Qualification documents are linked to the officer's entries.** The Qualifications uploader's category list offers the academic qualifications and professional memberships the officer entered (for example "Academic: B.Sc / B.Tech / B.Eng, Computer Science – University of Ibadan (2015)"), then the generic categories (NYSC certificate, Training certificate, Other, and the generic academic/professional ones only when nothing has been entered). The list refreshes as the entries change. The chosen text is saved with the file as its `documentName` (and in IndexedDB as `label`), so it shows in the review table, the PDF and the stored `documents` data; it is a snapshot, so editing the qualification afterwards does not rename a document already attached. Code: `qualLinked` in `js/app.js`, `getLinked` and `refreshCategories` in `js/document-upload.js`.

**Entry headings.** Each repeated entry (academic qualification, professional membership) has a heading: a numbered badge and a name that says what the entry is, for example "1 Secondary School Certificate", "2 Bachelor's Degree". Academic entries use the friendly name of the chosen qualification (`LEVEL_NAMES` in `js/app.js`); professional entries show the membership typed; postings show the MDA typed; each falls back to a generic name until something is chosen. Numbers and names update as the officer edits, adds or removes entries. Code: `labelRows`, `REP_TITLE` in `js/app.js`.

**Acknowledgement slip and PDF.** After submission the done page opens with a congratulations block (green tick, "Congratulations! Your registration has been submitted", a thank-you line using the officer's first name; `.done-hero` in `css/styles.css`, `#doneLead` set in `showDone`), then shows the finished slip itself, as an A4 sheet (`#slipPdf`, an iframe holding the PDF), with "Download slip (PDF)" and "Start a new record" under it (`showSlipPdf`, `downloadPdf` in `js/app.js`). The slip is always one A4 page: `buildPdf` draws it at a given density and `makePdf` tries the roomiest layout first, tightening (`PDF_DENSITY`) until it is one page; as a last resort it leaves out file names. Document headers are one line only (long ones are cut with "..."). Linked qualification documents appear under their short name ("Bachelor's Degree", "CCNA") via `slipDocName`. Browsers that cannot show a PDF inside a page (`navigator.pdfViewerEnabled === false`, many phones) keep the simple on-screen card (`#slipFallback`) and save the PDF when the button is pressed.

**Expected retirement** is pre-filled as the earlier of age 60 or 35 years of service; the officer can change it.

**Documents.** PDF or image (JPG, PNG, WEBP, AVIF, GIF, BMP, TIFF), 5MB each. The passport photograph is required and must be an image, not a PDF. Everything else is optional.

## One registration per officer (strict rule)
Each officer may submit one record only. Enforced in three layers:
1. **Database (the real guarantee).** Unique indexes on `officer_records` for Staff ID, phone and official email (file number is no longer collected) (older rows may still hold a NIN and its unique index; the form no longer collects one). IDs are compared ignoring case, spaces, dashes and slashes; phones by their last 10 digits. Defined in `supabase/migrations/one_registration_per_officer.sql`.
2. **`submit_record(p)`** is a wrapper that runs `check_duplicate(p)` and raises a friendly message such as "A record for this Staff ID has already been submitted." The original insert logic lives in `submit_record_core`, which the public cannot call. Re-sending the same submission id returns the same reference number instead of failing.
3. **The form** calls `check_duplicate` once, when the officer presses Submit record and before any file is uploaded, so no orphan files are left in storage. Moving between tabs makes no database calls. If the network fails, the form does not block; the database still decides on submit.

The submission id is stored in localStorage (`DRAFT_KEY:sid`) until a submit succeeds, so a retry after a dropped connection is the same record, never a second one. A repeated file upload on retry is treated as already uploaded.

Known trade-off: phone and official email are unique too, so two officers sharing one will be blocked and must use the help desk. `check_duplicate` is callable by the public and reveals whether an identifier is registered.

## Recover a lost slip
`recover.html` (third link in the navbar, and the target of the slip's QR code as `recover.html?ref=<reference>`; the `?ref` value is only shown as a hint, never used to fetch). The officer enters **surname + Staff ID + phone number** (the form no longer collects a NIN, so there is no NIN option; `recover_slip` still accepts `nin` for old callers and needs no database change). The page calls `recover_slip(p)`, then rebuilds the same A4 slip with `Slip.makePdf` and offers the PDF. Reference number and submission time are the originals.
- **Wrong or unknown details** always give the same "could not find a record" message; it never says which part was wrong.
- **Throttle:** failed lookups are logged in `recover_attempts` (no public access). More than 8 failures per address in 15 minutes, or 20 per surname in an hour, returns `too_many`. Log rows older than a day are deleted on each call.
- **Passport photo:** the slip photo is a small 7:9 JPEG. Records submitted after the feature have it stored (`officer_records.slip_photo`, saved by `attach_slip_photo({id, photo})` right after a successful submit; it only writes if none is stored). **Older records** have none, so `recover_slip` finds the uploaded passport image in the private bucket and returns a short-lived token (`photoToken`, table `recover_photo_tokens`, 3 minutes, no public access) plus the record `id`. `js/recover.js` sends the token to the Edge Function `recover-photo`, which returns a 60-second signed link to that one file; the browser cuts it to the same 7:9 JPEG, draws it on the slip and saves it with `attach_slip_photo` so the next recovery is instant. A wrong, expired or missing token gets nothing. If the photo cannot be loaded (for example the passport was uploaded as a PDF) the slip says "No passport photograph".
- The original uploaded files stay in the private bucket. The only one ever reachable from this page is the matched officer's own passport image, through a 60-second link issued after a successful match.
- Database: `supabase/migrations/recover_slip.sql` and `supabase/migrations/recover_photo_token.sql` (both already applied to the live project; the second replaces `recover_slip` and adds `recover_photo_tokens`). The Edge Function source is `supabase/functions/recover-photo/index.ts` (deployed with JWT check off, because the token is the credential). It adds `officer_records.slip_photo`, `recover_attempts`, `attach_slip_photo` and `recover_slip`, and does not touch `submit_record`, `submit_record_core` or `check_duplicate`.

## Supabase backend
Project ref `onpfkbyiggcruwzxmeqq` (URL and publishable key are in `js/config.js`; the publishable key is meant to be public).
- Table `officer_records`; files in the private storage bucket `officer-documents` (path `<submission id>/<section>-<type>-<n>-<name>`).
- Public functions: `submit_record(p jsonb)`, `check_duplicate(p jsonb)`, `recover_slip(p jsonb)`, `attach_slip_photo(p jsonb)`. Reference numbers look like `OYSG/IT/12345` (records made before December 2026 may still carry `OYSG/ICT/`).
- The record sheet holds NINs and phone numbers: restrict dashboard access to the committee.
- Database changes: write the SQL into `supabase/migrations/` and say so here.

## Older backends (not in this repo)
If `SUPABASE_URL` and `SUPABASE_KEY` are empty, `app.js` falls back to a Google Apps Script `ENDPOINT`, and if that is empty too, to demo mode (data kept in localStorage only, files not uploaded). The Apps Script `backend/Code.gs`, the Drive upload and the `Register` 19-column sheet described in older versions of this README are **not in this repo**; do not assume they exist.

## Deploy
Static host. Vercel is configured. No build step.

## Change log
- Removed the "Before you start" page; navbar is now Guidelines and Record; the form is the home page.
- Added the strict one-registration rule (database indexes, `check_duplicate`, early checks in the form, safe retries).
- Added no-skipping-ahead navigation, including after draft restore.
- Rewrote this README: corrected the draft-files statement (files persist in IndexedDB) and the backend description.
- Year dropdowns for service dates limited to sensible ranges (past dates 1975 to this year, next promotion up to 4 years ahead).
- Last posting MDA and post / location now auto-fill from Current MDA and Department / Unit unless typed manually.
- Date of last posting now auto-fills from Date of present post / appointment unless picked manually.
- Document category dropdown in the uploaders now shows its arrow icon (its CSS no longer overrides the shared select arrow).
- Qualifications uploader category list now shows the officer's own academic and professional entries so documents are linked to them.
- Entry headings in Academic qualifications, Professional certifications and Previous postings now show a numbered badge and a descriptive name (e.g. "Secondary School Certificate") instead of a bare number.
- ICT skills option "Data entry / Records digitisation" renamed "Data entry / Digitisation" so it fits on one line.
- Review page now keeps the line breaks the officer typed in multi-line answers (trainings, projects, additional information, addresses). The stored record already kept them; the acknowledgement slip does not show these fields.
- Acknowledgement PDF is now guaranteed to fit one A4 page, shows short document names, and is previewed in a dialog before download. En and em dashes no longer print as "?" in the PDF.
- Slip document headers are one line only: "Other personal / career supporting document" is now "Other supporting document", "Conversion / transfer of service letter" is "Conversion / Transfer Letter", two other long names were shortened, and any header still too long for the column is cut with "...". Older drafts with the old names are shown with the new ones.
- Done page now shows the acknowledgement PDF as an A4 sheet with the download and new-record buttons below it (the on-screen card is only the fallback for browsers that cannot show a PDF). The preview dialog was removed.
- Done page now starts with a congratulations message (tick, headline, thank-you line, "here is your confirmation slip") above the A4 slip, replacing the bare "Record submitted" heading.
- Fixed the done page showing only the small card instead of the A4 slip: jsPDF loads late (`defer`), so `makePdf` now waits for it (`pdfLibReady`, up to 15 s) and the page shows "Preparing your confirmation slip..." meanwhile. The small card appears only if the slip really cannot be built.
- Removed the "Here is your confirmation slip. Download it..." line from the done page. The inline slip now fills its A4 box edge to edge: the PDF is opened with `view=FitH` and the frame is oversized and clipped (`.slip-pdf iframe` in `css/styles.css`) to hide the PDF viewer's dark gutter; the frame ignores the mouse.
- Added the Recover page (`recover.html`, `js/recover.js`): surname + NIN (or surname + Staff ID + phone) brings back the A4 slip for download. New navbar link, footer link, and the slip's QR code now opens it.
- Moved all slip drawing code out of `js/app.js` into `js/slip.js` so the form and the Recover page share it; `makePdf` now takes the slip as an argument.
- Database: added `recover_slip`, `attach_slip_photo`, `recover_attempts` and `officer_records.slip_photo` (`supabase/migrations/recover_slip.sql`). The form saves the slip photo with the record after a successful submit.
- Recover page now shows the officer's passport photograph for every record, including those submitted before the slip photo was saved: `recover_slip` issues a short-lived token, the new Edge Function `recover-photo` returns a 60-second signed link to the passport file, and the photo is cached with `attach_slip_photo` (`supabase/migrations/recover_photo_token.sql`, `supabase/functions/recover-photo/index.ts`, `js/recover.js` v2).
- Recover page look: kept the site's own heading style, now centred, over one tall white panel with stacked fields, a full-width button and the help note under a thin line. Three plain "how it works" lines sit under the panel. The NIN is labelled "NIN" only. Markup ids are unchanged, so `js/recover.js` is untouched (`recover.html`, `css/pages.css` v=3).
- Navbar and footer brand now read "IT Officers" with the tag "OYO STATE GOVERNMENT / CIVIL / PUBLIC SERVICE" (`js/site.js` v=4; all pages load it).
- Brand "IT" sits centred above "Officers" in small spaced gold capitals (`css/styles.css` v=25; all pages load it).
- Brand "IT" made smaller (`css/styles.css` v=26: 1.6em, letter-spacing .16em; all pages load it).
- Removed NIN collection: the NIN field is gone from Personal Info, the "NIN document" category from the Personal uploader, and the NIN box and toggle from the Recover page, which now asks for surname + Staff ID + phone only. No database change: `submit_record` and `recover_slip` already treat NIN as optional (`app.js` v=34, `document-upload.js` v=10, `recover.js` v=3). Guidelines and About text updated.
- Removed "Secondment" from Employment type (now Permanent, Contract, Temporary).
- Last conversion / transfer of service and its date are now optional (no longer in `NONE_PAIRS`); both may stay blank. Guidelines and FAQ updated.
- Academic qualifications: Secondary, Higher institution and NYSC panels are open from the start and required (no close button); the fourth panel and any added later are optional and have a Close button (`app.js` v=35, `styles.css` v=27 adds `.req-tag`). Guidelines updated.
- Added the Primary School Certificate (FSLC) panel to Academic qualifications (first of four fixed panels: Primary, Secondary, Higher institution, NYSC; only Primary is non-compulsory). The extra panel that used to open on load is gone; additional qualifications are added by the officer. Fixed bug: Secondary and NYSC panels were missing from the Qualifications document category list (`qualLinked` ignored the locked level). `app.js` v=36, `slip.js` v=2 (also loaded by the Recover page).
- Fixed: restoring a saved draft with fewer academic rows than the four fixed panels showed only those rows; restore now tops up to `min` rows (`app.js` v=37).
- Qualifications uploader: the NYSC entry is no longer listed as an academic certificate; it has its own "Your NYSC certificate" group (`app.js` v=38, `document-upload.js` v=11, `slip.js` v=3).
- One professional certification panel is now open on load (soft: compulsory only once the officer starts filling it), with a Close button (`app.js` v=39).
- Qualifications: Primary School Certificate (FSLC) is now required like Secondary, Higher institution and NYSC (blank-primary handling removed). "Professional certification" renamed "Professional membership" (examples CPN, NCS; "Awarding body" is now "Professional body"; upload category and guidelines reworded). ICT Skills: removed "Do you have a personal laptop?" and "Available for redeployment if required?" (and the redeployment line on the About page). `app.js` v=40, `document-upload.js` v=12.
- Reference numbers now read `OYSG/IT/12345` (no "C"): the prefix is set in `submit_record_core` (migration `reference_prefix_oysg_it` applied to the live project; see `supabase/migrations/reference_prefix_it.sql`). The downloaded slip is now named after the officer, e.g. `Makinde Uthman Bibitayo OYSG-IT-14865.pdf` (a file name cannot contain "/", so it becomes "-"), in `makePdf` in `js/slip.js` v=4 (the Recover page uses it too).
- "ICT Officers" renamed "IT Officers" everywhere it names the register or its officers (slip header and footer, thank-you line, page title, About, FAQ, footer, news item, app name). Section names such as "ICT Skills" are unchanged. `slip.js` v=5, `app.js` v=41, `site.js` v=5, `config.js` v=8.
- Navbar and footer brand: the text "IT Officers" is replaced by the logo image `assets/logo-it-officers.png` (white Oyo map outline with "IT OFFICERS", transparent background) beside the crest; the gold divider and the "Oyo State Government / Civil / Public Service" tag stay. Markup in `index.html` and `BRAND` in `js/site.js`; styles `.brand .itlogo` in `css/styles.css` v=28 (all pages), `site.js` v=6.
- Personal Info: removed the "Personal email address" field (the official email on Career Info remains); marital status option "Widowed" is now "Widow / Widower" (old drafts are converted on restore). `app.js` v=42. Database: migration `personal_email_optional` applied to the live project (see `supabase/migrations/personal_email_optional.sql`): `officer_records.email` is now nullable and `submit_record_core` no longer requires it.
- Career Info: removed the "File number" field everywhere (form, slip, Recover page, help text). The slip's officer-details grid is now Full name / Staff ID + Grade level / Present post + Documents / MDA. Database: migration `file_no_optional` applied to the live project (see `supabase/migrations/file_no_optional.sql`): `officer_records.file_no` is nullable and `submit_record_core` no longer requires it; old rows keep their value. `app.js` v=43, `slip.js` v=6, `recover.js` v=4.
- Career Info: Office address field now spans the full row width so long addresses fit.
- Career Info: removed the optional "Supervisor's name and phone" field (form and Guidelines text). No database change; old drafts or rows that hold a supervisor value simply ignore it. `app.js` v=45.
- Career Info: removed the "Previous posting history" section (form, Guidelines and About text). Last posting stays. No database change; old drafts that hold a `postings` list ignore it. `app.js` v=46.
- Duplicate check moved to submission only: moving between form tabs (Next, tab clicks) no longer calls `check_duplicate`, so tab changes are instant and database traffic is lower. The single check still runs before files are uploaded, and `submit_record` still enforces the rule in the database. `app.js` v=47. No database change.
