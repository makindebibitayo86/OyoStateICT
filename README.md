# Oyo State ICT Officers Records Collation

Vanilla HTML, CSS and JavaScript. No build step.

## Structure
- `index.html` page shell
- `css/styles.css` styling
- `js/config.js` set your backend URL here
- `js/app.js` tabs, validation, draft saving, submission
- `backend/Code.gs` Google Apps Script that writes to a Google Sheet

## Tabs
Personal, Career, Qualifications, ICT Skills, Review & Submit. Each tab is validated before the officer can move on. Progress is auto-saved to the browser, so an officer can close the page and continue later on the same device.

## Set up the backend (5 minutes)
1. Create a Google Sheet. Open Extensions > Apps Script.
2. Paste `backend/Code.gs`, save.
3. Deploy > New deployment > Web app. Execute as: Me. Access: Anyone. Copy the Web app URL.
4. Paste the URL into `js/config.js` as `ENDPOINT`.
5. Host the folder on any static host (Netlify, Vercel, GitHub Pages, or a server).

Each submission becomes one row in the `Records` sheet. Qualifications and previous postings are stored as JSON in their columns. Submissions with a staff ID or NIN that already exists are rejected, and each officer gets a reference like `OFR-0042`.

If you edit `Code.gs` later, create a new deployment version for changes to go live.

## Demo mode
With `ENDPOINT` empty, submissions are saved to the browser's localStorage only. Use it for testing.

## Notes
- The Sheet is the admin view. Restrict its sharing to the committee. Do not expose it publicly: it holds NINs and phone numbers.
- 500 officers is well within Apps Script limits. Writes are locked so simultaneous submissions will not clash.


## Document uploads in the first three tabs
Personal Info, Career Info and Qualifications each have their own independent optional document uploader. Officers can attach multiple PDF or image files in each tab, preview them, and remove them before submission.

- **Personal Info:** passport photograph, NIN document, birth certificate / age declaration and other personal supporting documents.
- **Career Info:** first appointment, confirmation, promotion, conversion / transfer, posting and other career supporting documents.
- **Qualifications:** academic certificates / statements of result, professional certificates / licences, training certificates and other qualification documents.

Accepted formats: PDF, JPG/JPEG, PNG, WEBP, AVIF, GIF, BMP and TIFF. Maximum size is 5MB per file. On submission, the files are saved to a private Google Drive folder owned by the account that deployed the Apps Script web app. The `personalDocuments`, `careerDocuments` and `qualificationsDocuments` columns in `Records` hold the file metadata and Drive links. The Drive folder is not made public; restrict access to the committee as appropriate.

After replacing `backend/Code.gs`, create a **new Apps Script deployment version** and authorise Google Drive access when prompted. Selected file bytes remain in browser memory until submission; they are not retained in the browser's local draft, so officers should submit before closing or reloading if they have attached files. In demo mode (empty `ENDPOINT`), file metadata is recorded locally but files are not uploaded to Drive.

## Register in the headline format
The `Records` sheet holds one raw column per form field. In the Sheet, use the **Records > Build register (headline format)** menu (reload the Sheet once after pasting `Code.gs`, and authorise when asked) to produce a `Register` sheet with the 19 committee columns: S/N, name (surname first), DOB, gender, qualifications with dates, first appointment, confirmation, last conversion/transfer, present post/date, grade level, last and next promotion with dates, expected retirement, LGA of origin, last posting with date, WhatsApp phone, file no, staff ID, official email. The last posting register column uses the explicit last-posting fields, with previous-posting history as a fallback for older records. Run it again any time to refresh it.

Expected retirement is pre-filled on the form as the earlier of age 60 or 35 years of service, and the officer can change it.


The Qualifications document uploader is placed after the academic and professional qualification entry sections, at the bottom of that tab, matching the lower-page placement used for the other upload sections.


## Career Info fields
The Career Info tab includes required Staff ID and File number fields. Cadre, Step, and Station (LGA where you work) remain removed. It also captures the present post/date, last and next promotion details with dates, and last posting details with date.


## Headline schedule alignment
The existing form title and page identity remain **ICT Officers Records Collation | Oyo State Public Service**. Fields are grouped within each existing tab for easier completion. Career Info captures the present post/date, last and next promotion details with dates, and last posting details with date. The Apps Script `buildRegister` function maps these values into the committee's 19-column headline register. The existing personal, career and qualification uploaders remain separate.
