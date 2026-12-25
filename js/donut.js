// Quick Insights ring: spins up on page load and on Refresh (not on every filter change)
(() => {
  const donut = document.getElementById("donut"), pct = document.getElementById("pct");
  let armed = true, frame = 0, last = "";
  document.getElementById("reload").addEventListener("click", () => { armed = true; });
  const draw = (value, turn) => {
    donut.style.background = `conic-gradient(from ${turn}deg,var(--ring,var(--wine)) ${value}%,#e8b86a 0)`;
    last = donut.style.background;
    pct.textContent = Math.round(value) + "%";
  };
  new MutationObserver(() => {
    if (donut.style.background === last) return;
    cancelAnimationFrame(frame); // admin.js has drawn new figures
    const target = parseInt(pct.textContent, 10);
    if (!armed || Number.isNaN(target)) return;
    armed = false;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let start;
    const step = now => {
      start ??= now;
      const t = Math.min(1, (now - start) / 1400), eased = 1 - (1 - t) ** 3;
      draw(target * eased, 360 * eased);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    draw(0, 0);
    frame = requestAnimationFrame(step);
  }).observe(donut, { attributes: true, attributeFilter: ["style"] });
})();
