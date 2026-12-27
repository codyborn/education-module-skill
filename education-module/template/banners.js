/* Module banners: one hero illustration and one simplified icon per module, inline SVG,
   coloured through the module palette variables (--b1, --b2, --b3, --bbg) set in CSS. */
(function () {
  'use strict';
  const B = (window.Banners = {});
  const wrap = (id, inner, label, cls) => `<svg class="banner ${cls || 'hero'} mod-${id}" viewBox="0 0 600 200" role="img" aria-label="${label}" preserveAspectRatio="xMidYMid meet">${inner}</svg>`;
  const iconWrap = (id, inner, label) => `<svg class="banner icon mod-${id}" viewBox="0 0 24 24" role="img" aria-label="${label}">${inner}</svg>`;
  const circ = (x, y, r, cls) => `<circle cx="${x}" cy="${y}" r="${r}" class="${cls}"/>`;
  const dotsAlong = (path, n, cls) => { let s = ''; for (let i = 1; i < n; i++) s += `<circle r="3.2" class="${cls}"><animateMotion dur="${4 + i * 0.3}s" repeatCount="indefinite" path="${path}" begin="${(i * 0.9).toFixed(1)}s"/></circle>`; return s; };
  /* ---------- module art ----------
     One hero (600×200) and one icon (24×24) per module id, colored through the module palette
     classes (bbg, flow, pool, tok, chunk, i1-i3) that index.html maps to --b1/--b2/--b3/--bbg. */
  const HERO = {
    intro: () => {
      const p = 'M70 100 C 200 100, 220 50, 330 50 S 460 100, 530 100';
      let s = `<rect x="0" y="0" width="600" height="200" class="bbg"/><path d="${p}" class="flow f1"/>`;
      s += dotsAlong(p, 5, 'chunk') + circ(70, 100, 26, 'tok in') + circ(530, 100, 26, 'tok out');
      return s;
    },
  };
  const ICON = {
    intro: () => `<circle cx="5" cy="12" r="2.4" class="i1"/><path d="M7 12 C 11 12, 12 7, 15 7 S 18 12, 19 12" class="i2"/><circle cx="20" cy="12" r="2.4" class="i1"/>`,
  };
  const LABEL = { intro: 'A value flowing along a curve from a start to an end point' };
  B.hero = (id, cls) => (HERO[id] ? wrap(id, HERO[id](), LABEL[id], cls) : '');
  B.icon = (id) => (ICON[id] ? iconWrap(id, ICON[id](), LABEL[id]) : '');
})();
