/**
 * Google Apps Script backend for the Oyo ICT Officers Records project.
 * Deploy: Extensions > Apps Script (from a new Google Sheet), paste this, then
 * Deploy > New deployment > Web app > Execute as: Me > Who has access: Anyone.
 */
const SHEET_NAME = 'Records';
const UNIQUE_FIELDS = ['staffId', 'nin']; // duplicate check
const UPLOAD_FOLDER_NAME = 'Oyo State ICT Officers Supporting Documents';
const MAX_FILE_BYTES = 5 * 1024 * 1024;

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const d = JSON.parse(e.postData.contents);
    const uploadSections = ['personal', 'career', 'qualifications'];
    const uploadedBySection = {};
    uploadSections.forEach(section => {
      const files = Array.isArray(d[section + 'Files']) ? d[section + 'Files'] : [];
      delete d[section + 'Files'];
      uploadedBySection[section] = files;
    });
    ['surname', 'firstName', 'staffId', 'phone', 'email'].forEach(k => {
      if (!d[k]) throw new Error('Missing field: ' + k);
    });
    if (d.nin && !/^\d{11}$/.test(d.nin)) throw new Error('Invalid NIN');

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);

    // Check duplicate identifiers before creating any Drive files.
    const existingSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
    if (existingSheet && existingSheet.getLastRow() > 1) {
      const existingHeaders = existingSheet.getRange(1, 1, 1, existingSheet.getLastColumn()).getValues()[0];
      for (const key of UNIQUE_FIELDS) {
        if (!d[key]) continue;
        const col = existingHeaders.indexOf(key) + 1;
        if (col > 0) {
          const values = existingSheet.getRange(2, col, existingSheet.getLastRow() - 1, 1).getValues().flat().map(String);
          if (values.includes(String(d[key]))) throw new Error('A record with this ' + key.toUpperCase() + ' already exists.');
        }
      }
    }

    // Save documents from each of the first three form sections to a private Drive folder.
    // Keep section-specific metadata in the corresponding Sheet columns.
    const hasUploads = uploadSections.some(section => uploadedBySection[section].length);
    if (hasUploads) {
      const folder = getOrCreateUploadFolder_();
      uploadSections.forEach(section => {
        const files = uploadedBySection[section];
        if (files.length) d[section + 'Documents'] = files.map(file => saveSectionFile_(folder, file, d.staffId, section));
      });
    }

    const flat = {};
    Object.keys(d).forEach(k => {
      flat[k] = Array.isArray(d[k]) ? (d[k].length && typeof d[k][0] === 'object' ? JSON.stringify(d[k]) : d[k].join(', ')) : d[k];
    });

    let headers = sh.getLastRow() ? sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0] : [];
    if (!headers.length) headers = ['ref', 'receivedAt'];
    Object.keys(flat).forEach(k => { if (headers.indexOf(k) < 0) headers.push(k); });
    sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
    sh.setFrozenRows(1);

    ['phone', 'nin', 'staffId'].forEach(k => {
      const c = headers.indexOf(k) + 1;
      if (c) sh.getRange(1, c, sh.getMaxRows(), 1).setNumberFormat('@');
    });

    for (const k of UNIQUE_FIELDS) {
      if (!flat[k]) continue; // optional field left blank
      const col = headers.indexOf(k) + 1;
      if (col > 0 && sh.getLastRow() > 1) {
        const vals = sh.getRange(2, col, sh.getLastRow() - 1, 1).getValues().flat().map(String);
        if (vals.indexOf(String(flat[k])) >= 0) throw new Error('A record with this ' + k.toUpperCase() + ' already exists.');
      }
    }

    const ref = 'OFR-' + Utilities.formatString('%04d', sh.getLastRow()); // first record => OFR-0001
    flat.ref = ref; flat.receivedAt = new Date();
    sh.appendRow(headers.map(h => flat[h] === undefined ? '' : flat[h]));
    return out({ ok: true, ref: ref });
  } catch (err) {
    return out({ ok: false, error: String(err.message || err) });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

function doGet() { return out({ ok: true, service: 'Oyo ICT Records' }); }
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/* ---------- Register in the committee's headline format ---------- */
const REGISTER_SHEET = 'Register';
const REGISTER_HEADERS = ['S/N', 'FULL NAME OF OFFICER (SURNAME FIRST)', 'DATE OF BIRTH', 'GENDER', 'ACADEMIC QUALIFICATION WITH DATES', 'DATE OF FIRST APPOINTMENT', 'DATE OF CONFIRMATION OF APPT', 'LAST CONVERSION/TRANSFER OF SERVICE (IF ANY)', 'PRESENT POST/DATE', 'GRADE LEVEL', 'LAST PROMOTION WITH DATE', 'NEXT PROMOTION WITH DATE', 'EXPECTED DATE OF RETIREMENT', 'LOCAL GOVERNMENT OF ORIGIN', 'LAST POSTING WITH DATE', 'PHONE NO (WHATS APP)', 'FILE NO', 'STAFF ID', 'OFFICIAL EMAIL ADDRESS'];

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Records').addItem('Build register (headline format)', 'buildRegister').addToUi();
}

function buildRegister() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const src = ss.getSheetByName(SHEET_NAME);
  if (!src || src.getLastRow() < 2) { SpreadsheetApp.getUi().alert('No records yet.'); return; }
  const data = src.getDataRange().getValues();
  const head = data[0];
  const tz = ss.getSpreadsheetTimeZone();
  const day = v => {
    if (v instanceof Date) return Utilities.formatDate(v, tz, 'dd/MM/yyyy');
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v || ''));
    return m ? m[3] + '/' + m[2] + '/' + m[1] : String(v || '');
  };
  const list = v => { try { const a = JSON.parse(v); return Array.isArray(a) ? a : []; } catch (x) { return []; } };
  const join = (...p) => p.filter(Boolean).join(' ');

  const rows = data.slice(1).map((r, i) => {
    const o = {}; head.forEach((h, j) => { o[h] = r[j]; });
    const academic = list(o.academic).map(q => q.level + ', ' + q.course + ' (' + q.institution + ', ' + q.year + ')').join('; ');
    const posts = list(o.postings).sort((a, b) => String(a.to).localeCompare(String(b.to)));
    const last = posts.length ? posts[posts.length - 1] : null;
    return [
      i + 1,
      join(String(o.surname || '').toUpperCase(), o.firstName, o.middleName),
      day(o.dob), o.gender, academic,
      day(o.firstApptDate), day(o.confirmDate),
      join(o.lastConversion, day(o.lastConversionDate)),
      join(o.designation, '/', day(o.presentApptDate)),
      o.gradeLevel,
      join(o.lastPromotion, day(o.lastPromotionDate)), join(o.nextPromotion, day(o.nextPromotionDate)), day(o.expectedRetirement),
      o.lgaOrigin,
      join(o.lastPostingMda, o.lastPostingPost, day(o.lastPostingDate)) || (last ? join(last.mda + ',', last.post, '(' + last.from + ' to ' + last.to + ')') : ''),
      String(o.phone || ''), o.fileNo, String(o.staffId || ''), o.officialEmail
    ];
  });

  const sh = ss.getSheetByName(REGISTER_SHEET) || ss.insertSheet(REGISTER_SHEET);
  sh.clear();
  sh.getRange(1, 1, 1, REGISTER_HEADERS.length).setValues([REGISTER_HEADERS]).setFontWeight('bold').setWrap(true);
  sh.getRange(2, 1, rows.length, REGISTER_HEADERS.length).setNumberFormat('@').setValues(rows);
  sh.setFrozenRows(1);
}


function getOrCreateUploadFolder_() {
  const props = PropertiesService.getScriptProperties();
  const savedId = props.getProperty('CAREER_UPLOAD_FOLDER_ID');
  if (savedId) {
    try { return DriveApp.getFolderById(savedId); } catch (e) {}
  }
  const folder = DriveApp.createFolder(UPLOAD_FOLDER_NAME);
  props.setProperty('CAREER_UPLOAD_FOLDER_ID', folder.getId());
  return folder;
}

function saveSectionFile_(folder, file, staffId, section) {
  if (!file || !file.data || !file.fileName) throw new Error('An uploaded ' + section + ' document is incomplete.');
  if (Number(file.size) > MAX_FILE_BYTES) throw new Error('Each uploaded file must be 5MB or smaller.');
  const allowed = ['application/pdf','image/jpeg','image/png','image/webp','image/avif','image/gif','image/bmp','image/tiff'];
  if (allowed.indexOf(String(file.mimeType)) < 0) throw new Error('Unsupported career document type.');
  const bytes = Utilities.base64Decode(file.data);
  if (bytes.length > MAX_FILE_BYTES) throw new Error('Each uploaded file must be 5MB or smaller.');
  const safeStaff = String(staffId || 'officer').replace(/[^a-zA-Z0-9_-]/g, '_');
  const safeName = String(file.fileName).replace(/[\\\\/:*?"<>|#%]/g, '_').slice(0, 100);
  const blob = Utilities.newBlob(bytes, file.mimeType, safeStaff + '_' + Date.now() + '_' + safeName);
  const created = folder.createFile(blob);
  return {
    section: String(file.section || section),
    type: String(file.type || 'other'),
    documentName: String(file.documentName || (section + ' supporting document')),
    fileName: String(file.fileName),
    mimeType: String(file.mimeType),
    size: bytes.length,
    driveFileId: created.getId(),
    driveUrl: created.getUrl()
  };
}
