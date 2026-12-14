/* Shared by the record form (index.html) and the Recover page (recover.html): everything that draws the acknowledgement slip.
   Needs jsPDF (CDN), js/qrcode.js and js/crest-data.js (crest + logo) on the page. A slip is {ref, at, name, staffId, fileNo, designation, mda, gradeLevel, photo, docs:[{section, category, file}]}. */
(() => {
const MONTH_NAMES = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const LEVEL_NAMES = {"Primary / FSLC": "Primary School Certificate (FSLC)", "SSCE / WAEC / NECO": "Secondary School Certificate", "OND": "Ordinary National Diploma (OND)", "NCE": "Education Certificate (NCE)",
  "HND": "Higher National Diploma (HND)", "B.Sc / B.Tech / B.Eng": "Bachelor's Degree", "PGD": "Postgraduate Diploma (PGD)",
  "M.Sc / M.Tech / M.Eng": "Master's Degree", "M.Sc / M.Tech / M.Eng / MCS": "Master's Degree", "MBA / MPA": "Master's (MBA / MPA)", "PhD": "Doctorate (PhD)",
  "NYSC": "National Service (NYSC)", "Other": "Other Qualification"};
const longDate = d => { const n = d.getDate(), suf = n % 100 >= 11 && n % 100 <= 13 ? "th" : ({1: "st", 2: "nd", 3: "rd"}[n % 10] || "th"); return `${n}${suf} ${MONTH_NAMES[d.getMonth()]}, ${d.getFullYear()}`; };
const longStamp = iso => { const d = new Date(iso); if (isNaN(d)) return ""; let h = d.getHours(); const ap = h >= 12 ? "pm" : "am"; h = h % 12 || 12; return `${longDate(d)}, ${h}:${String(d.getMinutes()).padStart(2, "0")} ${ap}`; };
/* The slip shows the short name of each linked qualification document ("Bachelor's Degree", "CCNA"), not the full label with course, institution and year. */
const OLD_DOC_NAMES = {"Other personal supporting document": "Other supporting document", "Other career supporting document": "Other supporting document",
  "Conversion / transfer of service letter": "Conversion / Transfer Letter", "Academic certificate / statement of result": "Academic certificate / result"};
function slipDocName(label) {
  const t = String(label || ""); if (OLD_DOC_NAMES[t]) return OLD_DOC_NAMES[t];
  if (t.startsWith("Academic: ")) { const k = Object.keys(LEVEL_NAMES).find(k => t.startsWith("Academic: " + k)); if (k) return LEVEL_NAMES[k]; }
  if (t.startsWith("NYSC certificate")) return "NYSC certificate";
  if (t.startsWith("NYSC exemption")) return "NYSC exemption";
  if (t.startsWith("Professional: ")) return t.slice(14).split(/ \u2013 | \(\d{4}\)$/)[0].trim() || t;
  return t;
}
/* jsPDF's built-in fonts cannot draw dotted/accented letters (e.g. Yoruba ọ, ṣ), so the PDF writes them as plain letters; the screen and print versions keep them exactly. */
const pdfText = v => String(v == null ? "" : v).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[\u2013\u2014]/g, "-").replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/[^\x20-\x7E]/g, "?");
/* What the slip's QR code holds: the address of the Recover page with the reference number (e.g. https://your-site.vercel.app/recover.html?ref=OYSG%2FIT%2F77025),
   so scanning a lost-and-found slip leads the finder or the officer to the right place. Opened from a local file there is no web address, so it holds the plain reference number. */
function slipQrText(ref) {
  return /^https?:$/.test(location.protocol) ? new URL("recover.html?ref=" + encodeURIComponent(ref), location.href).href : ref;
}
/* Returns {data, w, h} for the crest, or null. Uses the built-in copy when present; otherwise the image is drawn through a canvas so jsPDF always receives a plain PNG,
   whatever the source file's encoding; the fetch route is the fallback (e.g. if the canvas is blocked). */
async function crestData() { return imageData("assets/crest.png", window.CREST); }
/* The IT Officers logo of the site header, same approach (built-in copy window.LOGO in js/crest-data.js). */
async function logoData() { return imageData("assets/logo-it-officers.png", window.LOGO); }
async function imageData(src, builtin) {
  if (builtin && builtin.data) return builtin; /* built-in copy (js/crest-data.js): works from file:// and http */
  try {
    const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
    const k = Math.min(1, 512 / Math.max(im.naturalWidth, im.naturalHeight));
    const w = Math.max(1, Math.round(im.naturalWidth * k)), h = Math.max(1, Math.round(im.naturalHeight * k));
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    c.getContext("2d").drawImage(im, 0, 0, w, h);
    return {data: c.toDataURL("image/png"), w, h};
  } catch (e) {}
  try {
    const res = await fetch(src); if (!res.ok) throw new Error("crest not found");
    const b = await res.blob();
    const data = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); });
    return {data, w: 1, h: 1};
  } catch (e) { return null; }
}
/* The slip must always fit on one A4 page. buildPdf draws it at a given vertical density k; makePdf tries the roomiest first and tightens until it is one page. */
const PDF_DENSITY = [[1], [0.92], [0.85], [0.72], [0.62], [0.62, true]];   /* [density, leave out file names]: the last resort for a very long list */
function buildPdf(s, crest, k, brief, logo) {
  const doc = new window.jspdf.jsPDF({unit: "mm", format: "a4"}), W = 210, L = 14, R = 196, CW = R - L, m = Math.max(k, 0.78);
  const WINE = [109, 31, 46], WINE_D = [74, 18, 32], GOLD = [196, 150, 42], GOLD_L = [226, 184, 77], GREY = [92, 74, 78], LINE = [232, 208, 213], TINT = [249, 240, 242], INK = [28, 18, 22];
  const T = pdfText;
  const label = (t, x, y, col = GREY, size = 7.5) => { doc.setFont("helvetica", "bold"); doc.setFontSize(size); doc.setTextColor(...col); doc.text(T(t).toUpperCase(), x, y, {charSpace: 0.35}); };
  const stampAt = longStamp(s.at).replace(/, (\d+:\d+ [ap]m)$/, " at $1");

  // header band
  const hH = 40 * k;
  doc.setFillColor(...WINE); doc.rect(0, 0, W, hH, "F"); doc.setFillColor(...GOLD); doc.rect(0, hH, W, 1.6, "F");
  let tx = L;
  if (crest) {
    const cs = 22 * k, cy = (hH - cs) / 2;
    doc.setFillColor(255, 255, 255); doc.setDrawColor(...GOLD); doc.setLineWidth(0.5); doc.roundedRect(L, cy, cs, cs, 4 * k, 4 * k, "FD");
    try {
      const box = 17 * k, sc = Math.min(box / crest.w, box / crest.h), iw = crest.w * sc, ih = crest.h * sc;
      doc.addImage(crest.data, "PNG", L + (cs - iw) / 2, cy + (cs - ih) / 2, iw, ih);
      tx = L + cs + 6;
    } catch (e) { doc.setFillColor(...WINE); doc.rect(L - 1, cy - 1, cs + 2, cs + 2, "F"); }
  }
  /* Same branding as the site header: IT Officers logo, gold divider, then "Oyo State Government / Civil / Public Service". Falls back to the plain title if the logo cannot load. */
  let drewLogo = false;
  if (logo) {
    try {
      const lh = 27 * k, sc = lh / logo.h, lw = logo.w * sc;
      doc.addImage(logo.data, "PNG", tx, (hH - lh) / 2, lw, lh, undefined, "FAST"); tx += lw + 5; drewLogo = true;
      const sh = 20 * k; doc.setDrawColor(...GOLD_L); doc.setLineWidth(0.6); doc.line(tx, (hH - sh) / 2, tx, (hH + sh) / 2); tx += 5;
      doc.setFont("helvetica", "bold"); doc.setTextColor(...GOLD_L);
      const lines = ["OYO STATE GOVERNMENT", "CIVIL / PUBLIC SERVICE"], room = 123 - tx;
      let fs = 8.2, cs = 0.35; const wid = () => { doc.setFontSize(fs); return Math.max(...lines.map(t => doc.getTextWidth(t) + t.length * cs)); };
      while (wid() > room && fs > 5.5) fs -= 0.2;
      doc.setFontSize(fs); lines.forEach((t, i) => doc.text(t, tx, hH * 0.5 + (i ? 4.6 : -1.6) * Math.max(k, 0.8) + (i ? 0 : 0), {charSpace: cs}));
    } catch (e) { drewLogo = false; tx = L + 22 * k + 6; }
  }
  if (!drewLogo) {
    doc.setTextColor(255, 255, 255); doc.setFont("times", "bold"); doc.setFontSize(18); doc.text("Oyo State Public Service", tx, hH * 0.525);
    label("IT Officers Record", tx, hH * 0.7, GOLD_L, 8.5);
  }
  { const ph = 9 * Math.max(k, 0.8), py = (hH - ph) / 2;
    doc.setDrawColor(...GOLD_L); doc.setLineWidth(0.3); doc.roundedRect(130, py, 66, ph, ph / 2, ph / 2, "S");
    const bt = "ACKNOWLEDGEMENT OF SUBMISSION"; doc.setFont("helvetica", "bold"); doc.setFontSize(6.4); label(bt, 163 - (doc.getTextWidth(bt) + bt.length * 0.35) / 2, py + ph * 0.62, GOLD_L, 6.4); }
  // hero: reference card + photo
  const hy = hH + 1.6 + 8.4 * k, hh = 44 * k, pw = 34 * k, cardW = CW - pw - 14;
  doc.setFillColor(...TINT); doc.setDrawColor(...LINE); doc.setLineWidth(0.3); doc.roundedRect(L, hy, cardW, hh, 1.5, 1.5, "FD");
  doc.setFillColor(...GOLD); doc.rect(L, hy, 1.6, hh, "F");
  label("Reference number", L + 9, hy + 13 * k);
  doc.setTextColor(...WINE); doc.setFont("times", "bold"); doc.setFontSize(31 * Math.max(k, 0.8)); doc.text(T(s.ref), L + 9, hy + 26 * k);
  doc.setFont("helvetica", "normal"); doc.setFontSize(9.5); doc.setTextColor(...GREY); doc.text(T("Submitted " + stampAt), L + 9, hy + 35.5 * k);
  doc.setDrawColor(...LINE); doc.roundedRect(R - pw, hy, pw, hh, 1.5, 1.5, "S");
  if (s.photo) { try { doc.addImage(s.photo, "JPEG", R - pw + 0.4, hy + 0.4, pw - 0.8, hh - 0.8); } catch (e) {} }
  else { doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(...GREY); doc.text(["No passport", "photograph"], R - pw / 2, hy + hh / 2, {align: "center"}); }

  // officer details grid
  const heading = (t, y, right) => {
    doc.setFont("times", "bold"); doc.setFontSize(14); doc.setTextColor(...WINE); doc.text(t, L, y);
    if (right) { doc.setFont("helvetica", "bold"); doc.setFontSize(8.5); doc.setTextColor(...GREY); doc.text(right, R, y, {align: "right"}); }
    doc.setDrawColor(...WINE); doc.setLineWidth(0.5); doc.line(L, y + 2.4, R, y + 2.4);
  };
  heading("Officer details", hy + hh + 12 * k);
  const split = L + CW * 4 / 6;
  const cells = [[{k: "Full name", v: s.name, big: true, w: CW}], [{k: "Staff ID", v: s.staffId, w: split - L}, {k: "Grade level", v: s.gradeLevel ? "GL " + String(s.gradeLevel).replace(/^\s*GL\s*/i, "").trim().padStart(2, "0") : "", w: R - split}],
    [{k: "Ministry / Department / Agency", v: s.mda, w: split - L}, {k: "Present post", v: s.designation, w: R - split}]];
  let gy = hy + hh + 12 * k + 6; const gTop = gy;
  doc.setDrawColor(...LINE); doc.setLineWidth(0.3);
  const rowH = cells.map(r => Math.max(...r.map(c => { doc.setFont(c.big ? "times" : "helvetica", "bold"); doc.setFontSize(c.big ? 17 : 10.5); return doc.splitTextToSize(T(c.v) || "-", c.w - 9).length * (c.big ? 7 : 4.8) + 9 * m; })));
  const gH = rowH.reduce((a, b) => a + b, 0);
  doc.roundedRect(L, gTop, CW, gH, 1.5, 1.5, "S");
  cells.forEach((r, i) => {
    let x = L;
    r.forEach(c => {
      label(c.k, x + 4.5, gy + 5.6 * m);
      doc.setFont(c.big ? "times" : "helvetica", "bold"); doc.setFontSize(c.big ? 17 : 10.5); doc.setTextColor(...(c.big ? WINE_D : INK));
      doc.text(doc.splitTextToSize(T(c.v) || "-", c.w - 9), x + 4.5, gy + (c.big ? 12.6 : 11.2) * m);
      x += c.w;
    });
    gy += rowH[i];
    if (i < cells.length - 1) doc.line(L, gy, R, gy);
  });
  doc.line(split, gTop + rowH[0], split, gTop + gH);

  // documents received, three columns: short name in bold, file name under it
  const NH = Math.max(26, 36 * k), LIMIT = 282 - NH - 7;
  let y = gTop + gH + 10 * k;
  heading("Documents received", y, s.docs.length + (s.docs.length === 1 ? " file" : " files")); y += 9 * k;
  const groups = [["personal", "Personal"], ["career", "Career"], ["qualifications", "Qualifications"]]
    .map(([key, n]) => ({n, items: s.docs.filter(d => d.section === key)}));
  const other = s.docs.filter(d => !["personal", "career", "qualifications"].includes(d.section));
  if (other.length) groups.push({n: "Other", items: other});
  const colW = (CW - 12) / 3, colX = [L, L + colW + 6, L + 2 * (colW + 6)], colY = [y, y, y];
  const newPage = () => { doc.addPage(); colY[0] = colY[1] = colY[2] = 20; };
  groups.filter(g => g.items.length).forEach(g => {
    let c = colY.indexOf(Math.min(...colY));
    if (colY[c] + 16 > LIMIT) { newPage(); c = 0; }
    let cy = colY[c], x = colX[c];
    label(g.n, x, cy + 3); const tw = doc.getTextWidth(T(g.n).toUpperCase()) + T(g.n).length * 0.35;
    doc.setFillColor(...WINE); doc.roundedRect(x + tw + 3, cy - 0.6, 6.5, 4.6, 2.3, 2.3, "F");
    doc.setFont("helvetica", "bold"); doc.setFontSize(7); doc.setTextColor(255, 255, 255); doc.text(String(g.items.length), x + tw + 6.25, cy + 2.6, {align: "center"});
    cy += 8; colY[c] = cy;
    g.items.forEach((d, i) => {
      doc.setFont("helvetica", "bold"); doc.setFontSize(8.5);
      let name = T(d.category); while (name.length > 1 && doc.getTextWidth(name) > colW - 7) name = name.replace(/.\.{0,3}$/, "") + "...";   /* a header never wraps: if it is too long, cut it with "..." */
      const cl = [name];
      doc.setFont("helvetica", "normal"); doc.setFontSize(7.5);
      const fl = brief ? [] : doc.splitTextToSize(T(d.file), colW - 7), h = 3.7 * cl.length + 3.2 * fl.length + 3.6 * m;
      if (colY[c] + h > LIMIT) {   /* a long group carries on in the emptiest column, or on a new page as a last resort */
        const o = colY.indexOf(Math.min(...colY));
        if (o !== c && colY[o] + h + 8 <= LIMIT) c = o; else { newPage(); c = 0; }
        label(g.n + " (cont.)", colX[c], colY[c] + 3); colY[c] += 8;
      }
      const yy = colY[c], xx = colX[c];
      doc.setFillColor(233, 247, 238); doc.circle(xx + 2.1, yy + 1.3, 2, "F");
      doc.setDrawColor(46, 139, 87); doc.setLineWidth(0.4); doc.lines([[0.9, 0.9], [1.8, -2.1]], xx + 1.2, yy + 1.4, [1, 1], "S");
      doc.setFont("helvetica", "bold"); doc.setFontSize(8.5); doc.setTextColor(...INK); doc.text(cl, xx + 6, yy + 2);
      doc.setFont("helvetica", "normal"); doc.setFontSize(7.5); doc.setTextColor(...GREY); if (fl.length) doc.text(fl, xx + 6, yy + 2 + 3.7 * cl.length);
      const bottom = yy + h - 1.3;
      if (i < g.items.length - 1) { doc.setDrawColor(...LINE); doc.setLineWidth(0.25); doc.setLineDashPattern([0.8, 0.8], 0); doc.line(xx, bottom, xx + colW, bottom); doc.setLineDashPattern([], 0); }
      colY[c] = yy + h;
    });
    colY[c] += 3;
  });
  if (!s.docs.length) { doc.setFont("helvetica", "normal"); doc.setFontSize(9.5); doc.setTextColor(...GREY); doc.text("No documents were attached.", L, y + 2); colY[0] = y + 8; }

  // note
  y = Math.max(...colY) + 3;
  if (y > 282 - NH - 4) { doc.addPage(); y = 20; }
  doc.setFillColor(251, 243, 220); doc.setDrawColor(...GOLD); doc.setLineWidth(0.4); doc.roundedRect(L, y, CW, NH, 1.5, 1.5, "FD");
  doc.setFont("helvetica", "bold"); doc.setFontSize(10); doc.setTextColor(...WINE_D); doc.text("Keep this slip.", L + 6, y + NH * 0.22);
  doc.setFont("helvetica", "normal"); doc.setFontSize(9.5); doc.setTextColor(...INK);
  const PS = NH - 7, PX = R - 4 - PS, PY = y + 3.5, step = NH >= 32 ? 4.9 : 4.3;   // white square on the right holding the QR code
  ["It confirms that your record was received.", "Quote the reference number above for any follow-up or verification.", "You do not need to submit again."]   // one sentence per line
    .flatMap(t => doc.splitTextToSize(t, PX - (L + 6) - 6)).forEach((ln, i) => doc.text(ln, L + 6, y + NH * 0.39 + i * step));
  doc.setFillColor(255, 255, 255); doc.setDrawColor(...LINE); doc.setLineWidth(0.3); doc.roundedRect(PX, PY, PS, PS, 1.2, 1.2, "FD");
  try {
    const qr = window.qrcode(0, "M"); qr.addData(slipQrText(T(s.ref))); qr.make();
    const n = qr.getModuleCount(), size = PS - 8, mod = size / n, qx = PX + 4, qy = PY + 4;   // 4 mm of white all round is the quiet zone
    doc.setFillColor(0, 0, 0);
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (!qr.isDark(r, c)) continue;
        let e = c; while (e + 1 < n && qr.isDark(r, e + 1)) e++;   // join a run of dark modules into one bar
        doc.rect(qx + c * mod, qy + r * mod, (e - c + 1) * mod, mod + 0.03, "F"); c = e;
      }
    }
  } catch (e) { doc.setFont("helvetica", "normal"); doc.setFontSize(7); doc.setTextColor(...GREY); doc.text(T(s.ref), PX + PS / 2, PY + PS / 2, {align: "center"}); }

  // footer on every page
  const pages = doc.getNumberOfPages();
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p); doc.setFillColor(...GOLD); doc.rect(0, 282, W, 1.2, "F"); doc.setFillColor(...WINE_D); doc.rect(0, 283.2, W, 14, "F");
    doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(233, 211, 216);
    doc.text("Oyo State Government - IT Officers Record", L, 291); doc.text(`Generated ${longDate(new Date())} - Page ${p} of ${pages}`, R, 291, {align: "right"});
  }
  return doc;
}
/* jsPDF is loaded with "defer" from a CDN, so on a fresh page load it may not be ready yet when the done page is built. Wait for it (up to 15 s) instead of giving up. */
function pdfLibReady() {
  return new Promise(resolve => {
    const ok = () => !!(window.jspdf && window.jspdf.jsPDF);
    if (ok()) return resolve(true);
    let waited = 0; const t = setInterval(() => { waited += 100; if (ok()) { clearInterval(t); resolve(true); } else if (waited >= 15000) { clearInterval(t); resolve(false); } }, 100);
  });
}
async function makePdf(s) {
  if (!s || !(await pdfLibReady())) return null;
  const crest = await crestData(), logo = await logoData();
  let doc;
  for (const [k, brief] of PDF_DENSITY) { doc = buildPdf(s, crest, k, brief, logo); if (doc.getNumberOfPages() === 1) break; }
  /* File name: the officer's full name (surname first) then the reference, e.g. "Makinde Uthman Bibitayo OYSG-IT-14865.pdf". A file name cannot hold "/", so the reference's slashes become hyphens. */
  const fileSafe = v => String(v == null ? "" : v).replace(/[\\\/:*?"<>|\u0000-\u001f]+/g, "-").replace(/\s+/g, " ").trim();
  return {doc, name: (fileSafe([s.name, s.ref].filter(Boolean).join(" ")) || "acknowledgement") + ".pdf"};
}
window.Slip = {MONTH_NAMES, LEVEL_NAMES, longDate, longStamp, slipDocName, pdfText, slipQrText, crestData, logoData, buildPdf, pdfLibReady, makePdf, PDF_DENSITY};
})();
