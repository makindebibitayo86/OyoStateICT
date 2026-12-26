/* Shared by every page: footer (all pages), header + menu (information pages), content lists, contact details and the on-page scroll spy. */
(() => {
  const C = window.CONFIG || {};
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));

  const BRAND = `<span class="crest"><img src="assets/crest.png" alt="Oyo State crest"></span>
      <div class="brand"><img class="itlogo" src="assets/logo-it-officers.png" alt="IT Officers"><i class="sep" aria-hidden="true"></i><span class="tag"><span>Oyo State Government</span><span>Public / Civil Service</span></span></div>`;
  const HEADER = `<nav class="site solo" id="siteNav">
  <div class="in">
    <a class="brandwrap" href="index.html">${BRAND}</a>
    <button type="button" class="burger" id="burger" aria-label="Open menu" aria-expanded="false" aria-controls="menu"><span></span><span></span><span></span></button>
    <div class="menu" id="menu">
      <div class="links"><a class="navlink nav-off" href="guidelines.html">Guidelines</a><a class="navlink" href="index.html">Fill the form</a><a class="navlink nav-off" href="recover.html">Recover</a></div>
    </div>
  </div>
</nav>`;
  const col = (h, links) => `<div class="fcol"><h3>${h}</h3><ul>${links.map(([t, u]) => `<li><a href="${u}">${t}</a></li>`).join("")}</ul></div>`;
  const FOOTER = `<footer class="site">
  <div class="in">
    <div class="fgrid">
      <div class="fbrand">
        <div class="brandwrap">${BRAND}</div>
        <p>The register of IT officers in the Oyo State Public Service, kept for official records and workforce planning.</p>
      </div>
      ${col("Records", [["Guidelines", "guidelines.html"], ["Fill the form", "index.html"], ["Update a record", "submission.html#update"], ["Check submission", "submission.html#check"], ["Recover my slip", "recover.html"]])}
      ${col("About", [["About the register", "about.html#about"], ["Purpose", "about.html#purpose"], ["Data protection", "about.html#data-protection"], ["News and notices", "news.html"], ["FAQ", "faq.html"]])}
      ${col("Contact", [["Help desk", "contact.html#help-desk"], ["Send an email", "contact.html#email"], ["Call the office", "contact.html#phone"], ["Find the office", "contact.html#office"]])}
      ${""/* Resources column hidden for now (max 5 links per column): ${col("Resources", [["Circulars", "library.html#circulars"], ["Downloads", "library.html#downloads"]])} */}
    </div>
    <div class="fbar"><span>&copy; 2026 Oyo State Government. All rights reserved.</span><span>Information collected here is used for official public service records only.</span></div>
  </div>
</footer>`;

  const mount = (id, html) => { const ph = $("#" + id); if (ph) ph.outerHTML = html; };
  const hasOwnHeader = !!$("#siteNav");          /* index.html has its own header and menu code in app.js */
  if (hasOwnHeader) { const ph = $("#siteHeader"); if (ph) ph.remove(); } else mount("siteHeader", HEADER);
  mount("siteFooter", FOOTER);
  /* Highlight the navbar link of the page being viewed (index.html has its own header and marks itself). */
  if (!hasOwnHeader) { const here = location.pathname.split("/").pop() || "index.html"; $$(".navlink").forEach(a => a.classList.toggle("on", a.getAttribute("href") === here)); }

  /* Hamburger menu for the injected header. */
  if (!hasOwnHeader) {
    const nav = $("#siteNav"), burger = $("#burger");
    const set = open => { nav.classList.toggle("open", open); burger.setAttribute("aria-expanded", String(open)); burger.setAttribute("aria-label", open ? "Close menu" : "Open menu"); };
    burger.addEventListener("click", () => set(!nav.classList.contains("open")));
    $("#menu").addEventListener("click", e => { if (e.target.closest("a")) set(false); });
    document.addEventListener("click", e => { if (!nav.contains(e.target)) set(false); });
    addEventListener("keydown", e => { if (e.key === "Escape") set(false); });
    matchMedia("(min-width:761px)").addEventListener("change", e => { if (e.matches) set(false); });
  }

  /* Lists driven by config.js (news, circulars, downloads). */
  const safeUrl = u => /^\s*(javascript|data):/i.test(u || "") ? "" : u;
  $$("[data-list]").forEach(box => {
    const items = Array.isArray(C[box.dataset.list]) ? C[box.dataset.list] : [];
    const empty = box.parentElement.querySelector("[data-empty]");
    if (empty) empty.hidden = items.length > 0;
    box.innerHTML = items.map(it => {
      const url = safeUrl(it.url);
      return `<article class="litem"><div>${it.date ? `<time>${esc(it.date)}</time>` : ""}<h3>${esc(it.title)}</h3>${it.summary ? `<p>${esc(it.summary)}</p>` : ""}</div>${url ? `<a class="btn ghost sm" href="${esc(url)}" target="_blank" rel="noopener">${esc(it.action || "Open")}</a>` : ""}</article>`;
    }).join("");
  });

  /* Contact details from config.js. */
  const K = C.CONTACT || {};
  const put = (key, html) => $$(`[data-contact="${key}"]`).forEach(el => { el.innerHTML = html; });
  const digits = v => String(v).replace(/[^\d+]/g, "");
  if (K.email) put("email", `<a class="big" href="mailto:${esc(K.email)}">${esc(K.email)}</a>`);
  if (K.phone) put("phone", `<a class="big" href="tel:${esc(digits(K.phone))}">${esc(K.phone)}</a>`);
  if (K.whatsapp) put("whatsapp", `<a class="big" href="https://wa.me/${esc(digits(K.whatsapp).replace(/^\+/, ""))}" target="_blank" rel="noopener">${esc(K.whatsapp)}</a>`);
  if (K.address) put("address", `<p>${esc(K.address)}</p><a class="btn ghost sm" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(K.address)}" target="_blank" rel="noopener">Open in Maps</a>`);
  if (K.hours) put("hours", `<p>${esc(K.hours)}</p>`);

  /* Scroll spy: highlights the "On this page" link for the section being read. A click or a #hash on load wins for a moment,
     so a short last section (which can never reach the top) still highlights the link that was chosen. */
  const toc = $(".toc");
  if (toc) {
    const links = $$("a[href^='#']", toc), secs = links.map(a => $(a.getAttribute("href"))).filter(Boolean);
    let shown = "", lock = 0;
    const offset = () => (toc.scrollWidth > toc.clientWidth || getComputedStyle(toc).position === "sticky" && innerWidth <= 860) ? 100 : 70;
    const show = id => {
      if (id === shown) return; shown = id;
      links.forEach(a => {
        const on = a.getAttribute("href") === "#" + id;
        a.classList.toggle("on", on); on ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current");
        if (on && toc.scrollWidth > toc.clientWidth) toc.scrollTo({left: a.offsetLeft - (toc.clientWidth - a.offsetWidth) / 2, behavior: "smooth"});
      });
    };
    const spy = () => {
      if (Date.now() < lock) return;
      let cur = secs[0];
      const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4 && scrollY > 0;
      if (atEnd) cur = secs[secs.length - 1];
      else secs.forEach(s => { if (s.getBoundingClientRect().top <= offset()) cur = s; });
      show(cur.id);
    };
    const choose = id => { if (!id || !secs.some(s => s.id === id)) return false; show(id); lock = Date.now() + 900; return true; };
    toc.addEventListener("click", e => { const a = e.target.closest("a"); if (a) choose(a.getAttribute("href").slice(1)); });
    addEventListener("hashchange", () => choose(location.hash.slice(1)));
    addEventListener("scroll", spy, {passive: true}); addEventListener("resize", spy);
    if (!choose(location.hash.slice(1))) spy();
  }
})();

// iPhones only show pressed (:active) styles when a touch listener exists
document.addEventListener("touchstart", () => {}, {passive: true});
