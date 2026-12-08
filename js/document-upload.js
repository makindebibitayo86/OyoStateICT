/* Reusable document uploader for Personal Info, Career Info and Qualifications. Files are previewed locally and sent to Apps Script
   as base64 during final submission; they are not persisted in the browser draft. */
(() => {
  const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif", "image/bmp", "image/tiff"];
  const IMAGE_EXTS = [".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif", ".bmp", ".tif", ".tiff"];
  const ACCEPT = [".pdf", ...IMAGE_EXTS].join(",");
  const MIME = ["application/pdf", ...IMAGE_TYPES];
  const CATEGORY_SETS = {
    personal: [
      ["passport", "Passport photograph"], ["nin", "NIN document"],
      ["birth", "Birth certificate / age declaration"], ["other", "Other personal supporting document"]
    ],
    career: [
      ["appointment", "Letter of first appointment"], ["confirmation", "Letter of confirmation"],
      ["promotion", "Last promotion letter"], ["conversion", "Conversion / transfer of service letter"],
      ["posting", "Current or previous posting letter"], ["other", "Other career supporting document"]
    ],
    qualifications: [
      ["academic", "Academic certificate / statement of result"],
      ["professional", "Professional certificate / licence"],
      ["training", "Training certificate"], ["other", "Other qualification document"]
    ]
  };
  const SECTION_COPY = {
    personal: ["Personal supporting documents (optional)", "Attach documents that support the personal information entered in this section."],
    career: ["Career supporting documents (optional)", "Attach documents that support appointment, confirmation, promotion, posting and other career details."],
    qualifications: ["Qualification documents (optional)", "Attach certificates and other documents supporting your academic, professional and training qualifications."]
  };
  const esc = value => String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const readBase64 = file => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("A selected file could not be read."));
    reader.onload = () => resolve(String(reader.result).split(",")[1] || "");
    reader.readAsDataURL(file);
  });

  window.DocumentUpload = {
    mount(container, options = {}) {
      const state = [];
      const mode = options.mode || "career";
      const TYPES = CATEGORY_SETS[mode] || CATEGORY_SETS.career;
      const copy = SECTION_COPY[mode] || SECTION_COPY.career;
      const maxBytes = options.maxBytes || 5 * 1024 * 1024;
      container.innerHTML = `
        <div class="document-uploader">
          <div class="document-uploader__heading">
            <strong>${copy[0]}</strong>
            <span>${copy[1]} You can attach more than one document.</span>
          </div>
          <div class="document-uploader__controls">
            <label class="document-uploader__type"><span>Document category</span>
              <select data-doc-type><option value="">Select document category</option>
                ${TYPES.map(([value,label]) => `<option value="${value}">${label}</option>`).join("")}
              </select>
            </label>
            <label class="document-uploader__choose"><span>Select image or PDF</span>
              <input data-doc-file type="file" accept="${ACCEPT}" disabled>
            </label>
          </div>
          <small class="document-uploader__help">Accepted formats: PDF, JPG, JPEG, PNG, WEBP, AVIF, GIF, BMP and TIFF. Maximum 5MB per file. Uploads are optional.</small>
          <div class="document-uploader__error" data-doc-error role="alert"></div>
          <div class="document-uploader__list" data-doc-list></div>
        </div>`;
      const typeSelect = container.querySelector("[data-doc-type]");
      const fileInput = container.querySelector("[data-doc-file]");
      const error = container.querySelector("[data-doc-error]");
      const list = container.querySelector("[data-doc-list]");
      const labelFor = key => (TYPES.find(x => x[0] === key) || [key, "Supporting document"])[1];

      function render() {
        list.innerHTML = state.map((item,index) => {
          const preview = item.file.type === "application/pdf" || item.file.name.toLowerCase().endsWith(".pdf")
            ? `<div class="document-preview__pdf"><span>PDF</span><small>${esc(item.file.name)}</small></div>`
            : `<img src="${item.url}" alt="${esc(item.label)} preview">`;
          return `<article class="document-preview">
            <div class="document-preview__visual">${preview}</div>
            <div class="document-preview__details"><strong>${esc(item.label)}</strong>
              <span>${esc(item.file.name)}</span><small>${(item.file.size/1024).toFixed(0)} KB · Ready to submit</small>
            </div>
            <button type="button" class="btn ghost sm danger" data-doc-remove="${index}">Remove</button>
          </article>`;
        }).join("");
      }
      typeSelect.addEventListener("change", () => {
        fileInput.disabled = !typeSelect.value; fileInput.value = ""; error.textContent = "";
      });
      fileInput.addEventListener("change", () => {
        error.textContent = "";
        const file = fileInput.files && fileInput.files[0], kind = typeSelect.value;
        if (!file || !kind) return;
        const ext = "." + file.name.split(".").pop().toLowerCase();
        if (!MIME.includes(file.type) && !ACCEPT.split(",").includes(ext)) {
          error.textContent = "Unsupported file. Please choose an image or PDF."; fileInput.value = ""; return;
        }
        if (file.size > maxBytes) {
          error.textContent = "This file is larger than 5MB. Please choose a smaller file."; fileInput.value = ""; return;
        }
        state.push({kind, label:labelFor(kind), file, url:URL.createObjectURL(file)});
        render(); fileInput.value = "";
      });
      list.addEventListener("click", e => {
        const btn = e.target.closest("[data-doc-remove]");
        if (!btn) return;
        const i = Number(btn.dataset.docRemove);
        URL.revokeObjectURL(state[i].url); state.splice(i,1); render();
      });
      return {
        getMetadata: () => state.map(x => ({section:mode, type:x.kind, documentName:x.label, fileName:x.file.name, mimeType:x.file.type, size:x.file.size})),
        getFilesAsBase64: async () => Promise.all(state.map(async x => ({
          section:mode, type:x.kind, documentName:x.label, fileName:x.file.name,
          mimeType:x.file.type || (x.file.name.toLowerCase().endsWith(".pdf") ? "application/pdf" : "application/octet-stream"),
          size:x.file.size, data:await readBase64(x.file)
        }))),
        clear: () => { state.forEach(x => URL.revokeObjectURL(x.url)); state.length=0; render(); }
      };
    }
  };
})();
