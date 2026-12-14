/* Reusable document uploader for Personal Info, Career Info and Qualifications. Files are previewed locally and sent to the server
   as base64 during final submission; they are not persisted in the browser draft. */
(() => {
  const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif", "image/bmp", "image/tiff"];
  const IMAGE_EXTS = [".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif", ".bmp", ".tif", ".tiff"];
  const ACCEPT = [".pdf", ...IMAGE_EXTS].join(",");
  const MIME = ["application/pdf", ...IMAGE_TYPES];
  const CATEGORY_SETS = {
    personal: [
      ["passport", "Passport photograph"]
    ],
    career: [["promotion", "Career documents"]],
    qualifications: [["qualifications", "Qualification documents"]]
  };
  const SECTION_COPY = {
    personal: ["Passport upload", "A passport photograph is required."],
    career: ["Career supporting documents (required)", "Merge your promotion letters and other career documents (appointment, confirmation and so on) into one PDF, then upload that single file. If you have never been promoted, include your other career documents."],
    qualifications: ["Academic and professional documents (required)", "Merge your academic certificates and professional certificates (primary, secondary, higher institution, NYSC and memberships) into one PDF, then upload that single file. If you have no professional memberships, include your academic certificates only."]
  };
  const esc = value => String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const readBase64 = file => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("A selected file could not be read."));
    reader.onload = () => resolve(String(reader.result).split(",")[1] || "");
    reader.readAsDataURL(file);
  });

  /* Attached files are also kept in IndexedDB (a browser store built for files), so a refresh does not lose them.
     They never leave this device until Submit, are removed after a successful submission, and expire after 7 days. */
  const KEEP_MS = 7 * 24 * 60 * 60 * 1000;
  const DB_NAME = ((window.CONFIG && window.CONFIG.DRAFT_KEY) || "oyo_ict_draft") + "_files";
  let dbPromise;
  const openDb = () => dbPromise || (dbPromise = new Promise((resolve, reject) => {
    try {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore("files", {keyPath: "id"});
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    } catch (err) { reject(err); }
  }));
  const withStore = (mode, run) => openDb().then(db => new Promise((resolve, reject) => {
    const t = db.transaction("files", mode), req = run(t.objectStore("files"));
    t.oncomplete = () => resolve(req ? req.result : undefined);
    t.onerror = t.onabort = () => reject(t.error);
  }));
  const putFile = rec => withStore("readwrite", s => s.put(rec));
  const delFile = id => withStore("readwrite", s => s.delete(id));
  const allFiles = () => withStore("readonly", s => s.getAll());
  /* Large passport photographs: scaled down (longest side 1600px) and saved as JPEG (quality 0.85) in the browser.
     Only files over SHRINK_OVER are touched; if the picture cannot be read, or the result is not smaller, the original is kept. */
  const SHRINK_OVER = 1024 * 1024, SHRINK_SIDE = 1600, SHRINK_QUALITY = 0.85;
  async function shrinkPhoto(file) {
    try {
      let bmp;
      try { bmp = await createImageBitmap(file, {imageOrientation: "from-image"}); } catch (e) { bmp = await createImageBitmap(file); }
      const k = Math.min(1, SHRINK_SIDE / Math.max(bmp.width, bmp.height));
      const c = document.createElement("canvas"); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
      const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(bmp, 0, 0, c.width, c.height);
      if (bmp.close) bmp.close();
      const blob = await new Promise(r => c.toBlob(r, "image/jpeg", SHRINK_QUALITY));
      if (!blob || blob.size >= file.size) return file;
      return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".jpg", {type: "image/jpeg", lastModified: Date.now()});
    } catch (e) { return file; }
  }
  const newId = () => (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : Date.now() + "-" + Math.random().toString(36).slice(2);

  /* A PDF file icon, drawn in the page so it needs no image file. */
  const PDF_ICON = '<svg class="pdf-icon" viewBox="0 0 48 58" role="img" aria-label="PDF document"><path d="M5 1h27l15 15v38a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V4a3 3 0 0 1 3-3z" fill="#fff" stroke="#c9c2c4" stroke-width="1.5"/><path d="M32 1v12a3 3 0 0 0 3 3h12z" fill="#e6dfe1"/><rect x="0" y="30" width="40" height="18" rx="3" fill="#c62828"/><text x="20" y="43.5" text-anchor="middle" font-family="Arial,sans-serif" font-size="12.5" font-weight="700" fill="#fff">PDF</text></svg>';

  window.DocumentUpload = {
    pdfIcon: PDF_ICON,
    mount(container, options = {}) {
      const state = [];
      const mode = options.mode || "career";
      const TYPES = CATEGORY_SETS[mode] || CATEGORY_SETS.career;
      const copy = SECTION_COPY[mode] || SECTION_COPY.career;
      const maxBytes = options.maxBytes || (mode === "career" || mode === "qualifications" ? 15 : 5) * 1024 * 1024;
      /* Categories that must be attached before the section counts as complete (the passport photograph, on the Personal tab). */
      const REQUIRED = options.required || (mode === "personal" ? ["passport"] : mode === "career" ? ["promotion"] : mode === "qualifications" ? ["qualifications"] : []);
      const IMAGE_ONLY = options.imageOnly || (mode === "personal" ? REQUIRED : []);
      /* Personal tab: one passport photograph only. No category list, image files only, nothing else can be attached. */
      const single = mode === "personal";
      /* The staged upload (drop box and finished card in the same spot, so the area never changes size) is used for the passport photograph and the career PDF. */
      /* Career tab: one PDF only (the promotion letters, already merged by the officer). */
      /* Career Info and Qualifications both take one merged PDF. */
      const onePdf = mode === "career" || mode === "qualifications", staged = single || onePdf, fixed = single ? "passport" : onePdf ? (mode === "career" ? "promotion" : "qualifications") : "";
      const DOC_NOUN = mode === "career" ? "career documents" : "academic and professional documents";
      const ACCEPT_HERE = single ? IMAGE_EXTS.join(",") : onePdf ? ".pdf" : ACCEPT;
      const isPdf = f => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf");
      /* The category list. Where the form can describe the officer's own entries (options.getLinked, used on Qualifications), those are offered first
         so each document is linked to a qualification they entered; the generic categories follow, minus any the entries already cover. */
      const safeLinked = () => { try { return (options.getLinked && options.getLinked()) || []; } catch (e) { return []; } };
      const plainOpt = ([value, label]) => `<option value="${value}">${esc(label)}${REQUIRED.includes(value) ? " (required)" : ""}</option>`;
      function categoryHTML() {
        const L = safeLinked();
        if (!L.length) return TYPES.map(plainOpt).join("");
        const groups = [["academic", "Your academic qualifications"], ["nysc", "Your National Service (NYSC)"], ["professional", "Your professional memberships"]];
        let h = groups.map(([k, g]) => { const rows = L.filter(x => x.kind === k); return rows.length ? `<optgroup label="${g}">${rows.map(x => `<option value="${esc(x.value)}" data-kind="${k}" data-label="${esc(x.label)}">${esc(x.label)}</option>`).join("")}</optgroup>` : ""; }).join("");
        const rest = TYPES.filter(([v]) => !L.some(x => x.kind === v));
        if (rest.length) h += `<optgroup label="Other documents">${rest.map(plainOpt).join("")}</optgroup>`;
        return h;
      }
      let lastCats = categoryHTML();
      container.innerHTML = `
        <div class="document-uploader">
          <div class="document-uploader__heading">
            <strong>${copy[0]}</strong>
            <span>${copy[1]}${single || onePdf ? "" : " You can attach more than one document."}</span>
          </div>
          ${single ? `<span class="passport-guide__title">Photo guide</span>
          <ul class="passport-guide">
            <li>Face the camera directly, full face visible</li>
            <li>Plain white or light background</li>
            <li>Even lighting, no shadows on your face</li>
            <li>No sunglasses, caps or filters</li>
          </ul>` : onePdf ? `<small class="document-uploader__help">PDF only, one file, maximum 15MB.</small>` : `<small class="document-uploader__help">Accepted formats: PDF, JPG, JPEG, PNG, WEBP, AVIF, GIF, BMP and TIFF. Maximum 5MB per file. Uploads are optional.</small>`}
          <div class="document-uploader__error" data-doc-error role="alert"></div>
          ${staged ? `<input data-doc-replace-input type="file" accept="${ACCEPT_HERE}" hidden>
          <div class="pp-stage${onePdf ? " pp-stage--pdf" : ""}" data-pp-stage data-state="empty">` : ""}
          <div class="document-uploader__list" data-doc-list></div>
          <div class="document-uploader__add" data-doc-add style="display:none;margin-top:12px">
            <button type="button" class="btn ghost sm" data-doc-add-btn>+ Add another document</button>
          </div>
          <div class="document-uploader__controls${staged ? " is-single" : ""}" data-doc-controls>
            <label class="document-uploader__type"${fixed ? ' style="display:none"' : ""}><span>Document category</span>
              <select data-doc-type><option value="">Select document category</option>
                ${lastCats}
              </select>
            </label>
            <label class="document-uploader__choose"${staged ? ' style="display:none"' : ""}><span>${single ? "Select passport photograph (image)" : onePdf ? "Select PDF" : "Select image or PDF"}</span>
              <input data-doc-file type="file" accept="${ACCEPT_HERE}" disabled>
            </label>
            <button type="button" class="btn ghost sm" data-doc-cancel style="display:none">Cancel</button>
            ${single ? `<div class="passport-drop" data-drop tabindex="0" role="button" aria-label="Add your passport photograph. Drag and drop an image here, or press Enter to choose one.">
              <svg viewBox="0 0 24 24" width="38" height="38" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V5"/><path d="M7.5 9.5 12 5l4.5 4.5"/><path d="M4 15v3.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V15"/></svg>
              <strong>Drag and drop your passport photograph here</strong>
              <span>or <u>click to browse</u> your files</span>
              <small>One image, JPG, PNG, WEBP and similar, up to 5MB</small>
            </div>
            <div class="passport-camera"><span>On a phone or laptop with a camera?</span>
              <button type="button" class="btn ghost sm" data-cam>Take a photo with your camera</button>
              <input data-doc-camera type="file" accept="image/*" capture="user" hidden>
            </div>` : onePdf ? `<div class="passport-drop" data-drop tabindex="0" role="button" aria-label="Add your merged ${DOC_NOUN}. Drag and drop a PDF here, or press Enter to choose one.">
              <svg viewBox="0 0 24 24" width="38" height="38" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M12 17v-6"/><path d="M9.5 13.5 12 11l2.5 2.5"/></svg>
              <strong>Drag and drop your merged PDF here</strong>
              <span>or <u>click to browse</u> your files</span>
              <small>One PDF, up to 15MB</small>
            </div>` : ""}
          </div>
          ${staged ? "</div>" : ""}
        </div>`;
      const typeSelect = container.querySelector("[data-doc-type]");
      const fileInput = container.querySelector("[data-doc-file]");
      const error = container.querySelector("[data-doc-error]");
      const list = container.querySelector("[data-doc-list]");
      const addWrap = container.querySelector("[data-doc-add]");
      const addBtn = container.querySelector("[data-doc-add-btn]");
      const controls = container.querySelector("[data-doc-controls]");
      const stage = container.querySelector("[data-pp-stage]");
      const cancelBtn = container.querySelector("[data-doc-cancel]");
      if (fixed) { typeSelect.value = fixed; fileInput.disabled = false; }
      const drop = container.querySelector("[data-drop]"), camBtn = container.querySelector("[data-cam]"), camInput = container.querySelector("[data-doc-camera]");
      /* Rebuild the list when the officer's entries changed; keeps the current choice when it still exists. */
      function refreshCategories() {
        const h = categoryHTML(); if (h === lastCats) return; lastCats = h;
        const cur = typeSelect.value;
        typeSelect.innerHTML = `<option value="">Select document category</option>` + h;
        typeSelect.value = [...typeSelect.options].some(o => o.value === cur) ? cur : "";
        fileInput.disabled = !typeSelect.value;
      }
      ["pointerdown", "focus", "keydown"].forEach(ev => typeSelect.addEventListener(ev, refreshCategories));
      let adding = false; /* true while the extra "add another" controls are open */
      function syncAdd() {
        const has = state.length > 0;
        if (!has) adding = false;
        if (staged) { /* passport and career PDF: both panels stay in place and crossfade, so the area never changes size */
          stage.dataset.state = has ? "filled" : "empty";
          controls.inert = has; list.inert = !has;
          return;
        }
        addWrap.style.display = has && !adding && !fixed ? "" : "none";
        controls.style.display = !has || (adding && !fixed) ? "" : "none";
        cancelBtn.style.display = has && adding ? "" : "none";
      }
      function closeAdd() { adding = false; typeSelect.value = fixed; fileInput.value = ""; fileInput.disabled = !fixed; syncAdd(); }
      const labelFor = key => (TYPES.find(x => x[0] === key) || [key, "Supporting document"])[1];

      const notify = () => { try { options.onChange && options.onChange(); } catch (e) {} };
      const fmtSize = b => b >= 1048576 ? (b / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(b / 1024)) + " KB";
      /* Phone file names can be very long ("WhatsApp Image 2026-12-12 at 10.45.32 AM (1).jpeg"): keep the start and the ending with the extension. */
      function shortName(name, max = 30) {
        if (name.length <= max) return name;
        const dot = name.lastIndexOf("."), ext = dot > 0 && name.length - dot <= 6 ? name.slice(dot) : "";
        const base = Array.from(name.slice(0, name.length - ext.length));
        return base.slice(0, Math.max(6, max - ext.length - 4)).join("") + "\u2026" + base.slice(-3).join("") + ext;
      }
      const CHECK = `<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="currentColor" stroke="none"/><path d="M4.8 8.3l2 2 4.2-4.4" stroke="#fff"/></svg>`;
      /* An invisible copy of the photo card keeps the photo panel exactly as tall as a real card at any text size, so the area is the same size with or without a photo. */
      const GHOST = staged ? `<article class="document-preview document-preview--photo${onePdf ? " document-preview--pdf" : ""}" aria-hidden="true"><div class="document-preview__visual"></div>
        <div class="document-preview__details"><strong>${single ? "Passport photograph" : mode === "career" ? "Career documents" : "Qualification documents"}</strong><span class="document-preview__file">${single ? "Passport.jpeg" : mode === "career" ? "Career documents.pdf" : "Qualification documents.pdf"}</span><small class="pp-meta">000 KB<i class="pp-sep" aria-hidden="true"></i><span class="pp-ok">${CHECK}Ready to submit</span></small>
          <div class="document-preview__actions"><button type="button" class="btn ghost sm" tabindex="-1" disabled>Replace</button><button type="button" class="btn ghost sm danger" tabindex="-1" disabled>Remove</button></div>
        </div></article>` : "";
      let clearTimer = 0;
      function render() {
        clearTimeout(clearTimer);
        const markup = state.map((item,index) => {
          const preview = item.file.type === "application/pdf" || item.file.name.toLowerCase().endsWith(".pdf")
            ? PDF_ICON
            : `<img src="${item.url}" alt="${esc(item.label)} preview">`;
          if (staged) return `<article class="document-preview document-preview--photo${onePdf ? " document-preview--pdf" : ""}">
            <div class="document-preview__visual">${preview}</div>
            <div class="document-preview__details"><strong>${esc(item.label)}</strong>
              <span class="document-preview__file" title="${esc(item.file.name)}">${esc(shortName(item.file.name))}</span><small class="pp-meta">${fmtSize(item.file.size)}<i class="pp-sep" aria-hidden="true"></i><span class="pp-ok">${CHECK}Ready to submit</span></small>
              <div class="document-preview__actions">
                <button type="button" class="btn ghost sm" data-doc-replace>Replace</button>
                <button type="button" class="btn ghost sm danger" data-doc-remove="${index}">Remove</button>
              </div>
            </div>
          </article>`;
          return `<article class="document-preview">
            <div class="document-preview__visual">${preview}</div>
            <div class="document-preview__details"><strong>${esc(item.label)}</strong>
              <span class="document-preview__file">${esc(item.file.name)}</span><small>${fmtSize(item.file.size)} · Ready to submit</small>
            </div>
            <button type="button" class="btn ghost sm danger" data-doc-remove="${index}">Remove</button>
          </article>`;
        }).join("");
        if (staged && !state.length && list.querySelector("[data-doc-remove]")) {
          /* Removed: leave the old card in place while the panel fades out, then swap in the invisible copy. */
          clearTimer = setTimeout(() => { if (!state.length) list.innerHTML = GHOST; }, 240);
        } else list.innerHTML = markup || GHOST;
        list.querySelectorAll(".document-preview__visual img").forEach(img => {
          const shown = () => img.classList.add("is-loaded");
          if (img.complete) shown(); else { img.addEventListener("load", shown, {once:true}); img.addEventListener("error", shown, {once:true}); }
        });
        syncAdd();
      }
      addBtn.addEventListener("click", () => { adding = true; error.textContent = ""; syncAdd(); typeSelect.focus(); });
      cancelBtn.addEventListener("click", () => { error.textContent = ""; closeAdd(); });
      typeSelect.addEventListener("change", () => {
        fileInput.disabled = !typeSelect.value; fileInput.value = ""; error.textContent = "";
      });
      fileInput.addEventListener("change", () => attachFile(fileInput.files && fileInput.files[0]));
      let preparing = false;
      function attachFile(file, replacing) {
        error.textContent = "";
        const opt = typeSelect.selectedOptions[0], kind = (opt && opt.dataset.kind) || typeSelect.value;
        const chosenLabel = (opt && opt.dataset.label) || labelFor(kind);
        if (!file || !kind) return;
        const ext = "." + file.name.split(".").pop().toLowerCase();
        if (!MIME.includes(file.type) && !ACCEPT.split(",").includes(ext)) {
          error.textContent = single ? "Unsupported file. Please choose an image." : onePdf ? "Unsupported file. Please choose a PDF." : "Unsupported file. Please choose an image or PDF."; fileInput.value = ""; return;
        }
        if (IMAGE_ONLY.includes(kind) && isPdf(file)) {
          error.textContent = "The " + labelFor(kind).toLowerCase() + " must be an image (JPG, PNG, WEBP and similar), not a PDF."; fileInput.value = ""; return;
        }
        if (onePdf && !isPdf(file)) {
          error.textContent = "Please upload a PDF document, not an image or other file."; fileInput.value = ""; return;
        }
        if (file.size > maxBytes) {
          error.textContent = `This file is larger than ${maxBytes / 1024 / 1024}MB. Please choose a smaller file.`; fileInput.value = ""; return;
        }
        /* A large passport photograph (over 1MB) is shrunk in the browser first, so it uploads fast. Small ones are never touched. */
        if (single && kind === "passport" && !isPdf(file) && file.size > SHRINK_OVER) {
          if (preparing) return;
          preparing = true; error.textContent = "Preparing your photograph...";
          shrinkPhoto(file).then(f => { preparing = false; error.textContent = ""; commit(f); });
          return;
        }
        commit(file);
        function commit(file) {
        if (replacing) { /* the new file passed every check: only now let go of the old one */
          state.splice(0).forEach(old => { URL.revokeObjectURL(old.url); delFile(old.id).catch(() => {}); });
        }
        const hadFocus = staged && (controls.contains(document.activeElement) || list.contains(document.activeElement));
        const item = {id:newId(), kind, label:chosenLabel, file, url:URL.createObjectURL(file)};
        state.push(item);
        putFile({id:item.id, section:mode, kind, label:chosenLabel, name:file.name, type:file.type, blob:file, savedAt:Date.now()})
          .catch(() => { error.textContent = "This file is attached, but could not be kept after a page refresh."; });
        adding = false; typeSelect.value = fixed; fileInput.disabled = !fixed;
        render(); fileInput.value = ""; notify();
        if (hadFocus) { const r = list.querySelector("[data-doc-replace]"); if (r) r.focus({preventScroll:true}); } /* keyboard users keep their place */
        }
      }
      if (staged) {
        /* Drag and drop, click, keyboard, and the camera button all end in attachFile. */
        const stop = e => { e.preventDefault(); e.stopPropagation(); };
        drop.addEventListener("click", () => fileInput.click());
        drop.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { stop(e); fileInput.click(); } });
        ["dragenter", "dragover"].forEach(ev => drop.addEventListener(ev, e => { stop(e); drop.classList.add("is-over"); }));
        ["dragleave", "dragend"].forEach(ev => drop.addEventListener(ev, e => { stop(e); drop.classList.remove("is-over"); }));
        drop.addEventListener("drop", e => {
          stop(e); drop.classList.remove("is-over");
          const files = e.dataTransfer && e.dataTransfer.files;
          if (!files || !files.length) return;
          if (files.length > 1) { error.textContent = single ? "Please drop one photograph only." : "Please drop one PDF only."; return; }
          attachFile(files[0]);
        });
        if (camBtn) {
          camBtn.addEventListener("click", () => camInput.click());
          camInput.addEventListener("change", () => { const f = camInput.files && camInput.files[0]; camInput.value = ""; attachFile(f); });
        }
      }
      if (staged) {
        /* Replace: choose a new file. A bad file shows an error and the current photograph stays. */
        const replaceInput = container.querySelector("[data-doc-replace-input]");
        replaceInput.addEventListener("change", () => { const f = replaceInput.files && replaceInput.files[0]; replaceInput.value = ""; if (f) attachFile(f, true); });
        list.addEventListener("click", e => { if (e.target.closest("[data-doc-replace]")) { error.textContent = ""; replaceInput.click(); } });
      }
      list.addEventListener("click", e => {
        const btn = e.target.closest("[data-doc-remove]");
        if (!btn) return;
        const i = Number(btn.dataset.docRemove);
        URL.revokeObjectURL(state[i].url); delFile(state[i].id).catch(() => {}); state.splice(i,1); render(); notify();
        if (staged && drop) drop.focus({preventScroll:true});
      });
      if (staged) { list.innerHTML = GHOST; syncAdd(); }
      const ready = (async () => {
        try {
          const cutoff = Date.now() - KEEP_MS;
          const mine = (await allFiles()).filter(r => r.section === mode).sort((a, b) => a.savedAt - b.savedAt);
          for (const r of mine) {
            if (r.savedAt < cutoff || (fixed && (r.kind !== fixed || state.length)) || (onePdf && !/\.pdf$/i.test(r.name) && r.type !== "application/pdf")) { delFile(r.id).catch(() => {}); continue; }
            const file = new File([r.blob], r.name, {type: r.type});
            state.push({id:r.id, kind:r.kind, label:r.label || labelFor(r.kind), file, url:URL.createObjectURL(file)});
          }
          render(); notify();
        } catch (err) { /* storage unavailable (e.g. private browsing): files simply stay in memory only */ }
        /* A restored draft appears at once; only changes the officer makes afterwards animate. */
        if (stage) requestAnimationFrame(() => requestAnimationFrame(() => stage.classList.add("is-live")));
      })();
      return {
        ready,
        refreshCategories,
        hasPassport: () => state.some(x => x.kind === "passport" && !isPdf(x.file)),
        missingRequired: () => REQUIRED.filter(k => !state.some(x => x.kind === k && !(IMAGE_ONLY.includes(k) && isPdf(x.file)))).map(labelFor),
        setRequiredError: (show, scroll) => {
          error.textContent = show ? (onePdf ? `Upload your merged ${DOC_NOUN} (PDF).` : "A passport photograph is required. Attach an image (not a PDF).") : "";
          if (show && scroll) container.scrollIntoView({behavior: "smooth", block: "center"});
        },
        getFiles: () => state.map(x => ({id:x.id, section:mode, type:x.kind, documentName:x.label, file:x.file})),
        getPreviewUrl: kind => {
          const x = state.find(i => i.kind === kind && !(i.file.type === "application/pdf" || i.file.name.toLowerCase().endsWith(".pdf")));
          return x ? x.url : "";
        },
        getItems: () => state.map(x => ({section:mode, type:x.kind, documentName:x.label, fileName:x.file.name, mimeType:x.file.type, size:x.file.size, url:x.url, isPdf:x.file.type === "application/pdf" || x.file.name.toLowerCase().endsWith(".pdf")})),
        getMetadata: () => state.map(x => ({section:mode, type:x.kind, documentName:x.label, fileName:x.file.name, mimeType:x.file.type, size:x.file.size})),
        getFilesAsBase64: async () => Promise.all(state.map(async x => ({
          section:mode, type:x.kind, documentName:x.label, fileName:x.file.name,
          mimeType:x.file.type || (x.file.name.toLowerCase().endsWith(".pdf") ? "application/pdf" : "application/octet-stream"),
          size:x.file.size, data:await readBase64(x.file)
        }))),
        clear: () => { state.forEach(x => { URL.revokeObjectURL(x.url); delFile(x.id).catch(() => {}); }); state.length=0; render(); notify(); }
      };
    }
  };
})();
