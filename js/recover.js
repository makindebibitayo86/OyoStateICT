/* Recover page: the officer enters surname + NIN (or surname + Staff ID + phone if no NIN was given), the database function recover_slip() checks them,
   and the same A4 acknowledgement slip as on the confirmation page is rebuilt (js/slip.js) and offered for download. */
(() => {
  const C = window.CONFIG || {}, S = window.Slip;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = v => String(v == null ? "" : v).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
  const MSG = {
    invalid: "Please fill in every box correctly. The NIN is exactly 11 digits.",
    not_found: "We could not find a record that matches these details. Check the spelling of your surname and the NIN you gave, then try again. If it still does not work, contact the help desk.",
    too_many: "Too many unsuccessful tries. Please wait about 15 minutes and try again, or contact the help desk.",
    network: "Could not reach the register. Check your connection and try again.",
    off: "Recovery is not available right now. Please contact the help desk."
  };
  const form = $("#rcv"), err = $("#rcvErr"), go = $("#rcvGo");
  let noNin = false, made = null, blobUrl = "";

  /* A scanned slip opens this page with ?ref=...: show it as a hint only (it is never used to fetch anything). */
  try {
    const ref = new URLSearchParams(location.search).get("ref");
    if (ref && /^[A-Za-z0-9\/-]{4,30}$/.test(ref)) { const n = $("#rcvRef"); n.innerHTML = `Looking for the slip with reference number <b>${esc(ref)}</b>? Enter your details below to get it back.`; n.hidden = false; }
  } catch (e) {}

  const setMode = on => {
    noNin = on;
    $("#fNin").hidden = on; $("#fStaff").hidden = !on; $("#fPhone").hidden = !on;
    $("#rcvToggle").textContent = on ? "I have my NIN, use it instead" : "I did not give a NIN when I registered";
    showErr("");
  };
  const showErr = m => { err.textContent = m; err.hidden = !m; };
  $("#rcvToggle").onclick = () => setMode(!noNin);

  async function lookup(p) {
    if (!C.SUPABASE_URL || !C.SUPABASE_KEY) return {error: "off"};
    try {
      const res = await fetch(`${C.SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/rpc/recover_slip`, {method: "POST", headers: {apikey: C.SUPABASE_KEY, "Content-Type": "application/json"}, body: JSON.stringify({p})});
      if (!res.ok) return {error: "network"};
      return await res.json();
    } catch (e) { return {error: "network"}; }
  }

  /* Records submitted before the slip photo was saved have none: the database hands back a short-lived token, the recover-photo function trades it for a
     60-second link to the uploaded passport file, and the photo is cut to the same 7:9 JPEG the slip uses. The result is saved back (attach_slip_photo) so the next recovery is instant. */
  const rpc = (fn, body) => fetch(`${C.SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/rpc/${fn}`, {method: "POST", headers: {apikey: C.SUPABASE_KEY, "Content-Type": "application/json"}, body: JSON.stringify(body)});
  async function fetchPhoto(token) {
    const base = C.SUPABASE_URL.replace(/\/+$/, "");
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 15000);
    let objUrl = "";
    try {
      const a = await fetch(`${base}/functions/v1/recover-photo`, {method: "POST", headers: {apikey: C.SUPABASE_KEY, "Content-Type": "application/json"}, body: JSON.stringify({token}), signal: ctl.signal});
      if (!a.ok) return "";
      const {url} = await a.json(); if (!url) return "";
      const f = await fetch(url, {signal: ctl.signal}); if (!f.ok) return "";
      objUrl = URL.createObjectURL(await f.blob());
      const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = objUrl; });
      const W = 350, H = 450, c = document.createElement("canvas"); c.width = W; c.height = H;
      const g = c.getContext("2d"), k = Math.max(W / img.width, H / img.height), w = img.width * k, h = img.height * k;
      g.fillStyle = "#fff"; g.fillRect(0, 0, W, H); g.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
      return c.toDataURL("image/jpeg", 0.85);
    } catch (e) { return ""; }
    finally { clearTimeout(timer); if (objUrl) URL.revokeObjectURL(objUrl); }
  }

  form.addEventListener("submit", async e => {
    e.preventDefault(); showErr("");
    const surname = $("#rSurname").value.trim(), nin = $("#rNin").value.replace(/\s+/g, ""), staff = $("#rStaff").value.trim(), phone = $("#rPhone").value.trim();
    const p = {surname};
    if (noNin) { p.staffId = staff; p.phone = phone; } else p.nin = nin;
    const ok = surname && (noNin ? staff && phone.replace(/\D/g, "").length >= 10 : /^\d{11}$/.test(nin));
    if (!ok) { showErr(MSG.invalid); return; }
    go.disabled = true; go.textContent = "Searching...";
    const r = await lookup(p);
    if (!r || r.error || !r.ref) { go.disabled = false; go.textContent = "Find my slip"; showErr(MSG[(r && r.error) || "network"] || MSG.network); return; }
    if (!r.photo && r.photoToken) {
      go.textContent = "Loading your photograph...";
      r.photo = await fetchPhoto(r.photoToken);
      if (r.photo && r.id) rpc("attach_slip_photo", {p: {id: r.id, photo: r.photo}}).catch(() => {});
    }
    go.disabled = false; go.textContent = "Find my slip";
    show(r);
  });

  function show(r) {
    /* Same short document names as the slip made at submission. */
    const slip = {ref: r.ref, at: r.at, name: r.name, staffId: r.staffId, fileNo: r.fileNo, designation: r.designation, mda: r.mda, gradeLevel: r.gradeLevel, photo: r.photo || "",
      docs: (r.docs || []).map(d => ({section: d.section, category: S.slipDocName(d.category), file: d.file}))};
    $("#rcvFormBox").hidden = true; $("#rcvResult").hidden = false;
    $("#rcvLead").textContent = `${slip.name}, here is your acknowledgement slip for reference ${slip.ref}.`;
    $("#refNo").textContent = slip.ref;
    $("#slip").innerHTML = `${slip.photo ? `<img class="slip-photo" src="${esc(slip.photo)}" alt="Passport photograph">` : `<div class="slip-nophoto">No passport photograph</div>`}
      <dl><dt>Name</dt><dd class="strong">${esc(slip.name)}</dd><dt>Staff ID</dt><dd>${esc(slip.staffId)}</dd><dt>Post</dt><dd>${esc(slip.designation)}</dd><dt>MDA</dt><dd>${esc(slip.mda)}</dd><dt>Submitted</dt><dd>${esc(S.longStamp(slip.at))}</dd><dt>Documents</dt><dd>${slip.docs.length} attached</dd></dl>`;
    made = null; $("#slipPdfWrap").hidden = true; $("#slipFallback").hidden = true;
    window.scrollTo(0, 0); $("#rcvResult h2").setAttribute("tabindex", "-1"); $("#rcvResult h2").focus({preventScroll: true});
    render(slip);
  }

  /* Same behaviour as the confirmation page: the A4 slip inline where the browser can show a PDF, otherwise the small card, and the PDF on demand. */
  async function render(slip) {
    const wait = $("#slipWait");
    if (navigator.pdfViewerEnabled === false) { $("#slipFallback").hidden = false; return; }
    wait.hidden = false;
    try {
      made = await S.makePdf(slip); if (!made) throw new Error("no pdf");
      if (blobUrl) URL.revokeObjectURL(blobUrl);
      blobUrl = URL.createObjectURL(made.doc.output("blob"));
      $("#slipPdf").src = blobUrl + "#toolbar=0&navpanes=0&scrollbar=0&view=FitH";
      $("#slipPdfWrap").hidden = false; wait.hidden = true;
    } catch (e) { wait.hidden = true; $("#slipFallback").hidden = false; }
    $("#pdf").onclick = async () => {
      const m = made || await S.makePdf(slip);
      if (m) m.doc.save(m.name); else showErr(MSG.network);
    };
  }

  $("#again").onclick = () => {
    if (blobUrl) { URL.revokeObjectURL(blobUrl); blobUrl = ""; }
    $("#slipPdf").removeAttribute("src"); made = null;
    $("#rcvResult").hidden = true; $("#rcvFormBox").hidden = false; form.reset(); setMode(false); window.scrollTo(0, 0);
  };
})();
