/* Inline SVG figures. Each returns an SVG string styled through CSS classes so it follows the theme. */
(function () {
  'use strict';
  const F = (window.Figures = {});
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const T = (x) => window.t(x);
  const svg = (w, h, inner, label) => `<figure class="fig"><svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(T(label))}">${inner}</svg><figcaption>${esc(T(label))}</figcaption></figure>`;
  const box = (x, y, w, h, lines, cls) => {
    const ls = Array.isArray(lines) ? lines : [lines];
    const lh = 15, y0 = y + h / 2 - ((ls.length - 1) * lh) / 2 + 4;
    return `<g class="fb ${cls || ''}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7"/>${ls.map((l, i) => `<text x="${x + w / 2}" y="${y0 + i * lh}" text-anchor="middle" class="${i === 0 ? 't1' : 't2'}">${esc(T(l))}</text>`).join('')}</g>`;
  };
  const arrow = (x1, y1, x2, y2, cls, label) => `<g class="fa ${cls || ''}"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" marker-end="url(#ah)"/>${label ? `<text x="${(x1 + x2) / 2}" y="${(y1 + y2) / 2 - 8}" text-anchor="middle" class="pl t2">${esc(T(label))}</text>` : ''}</g>`;
  const txt = (x, y, s, cls, anchor) => `<text x="${x}" y="${y}" class="${cls || 't2'}" text-anchor="${anchor || 'start'}">${esc(T(s))}</text>`;
  const ptxt = (x, y, s, cls, anchor) => `<text x="${x}" y="${y}" class="pl ${cls || 't2'}" text-anchor="${anchor || 'start'}">${esc(T(s))}</text>`;
  const leader = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="leader"/>`;
  // After an SVG is in the DOM, draw a background pill behind every text.pl so it reads over lines in both themes.
  F.decorate = (root) => { (root || document).querySelectorAll('svg text.pl').forEach((t) => { if (t.previousElementSibling && t.previousElementSibling.classList && t.previousElementSibling.classList.contains('pill')) return; let b; try { b = t.getBBox(); } catch (e) { return; } const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect'); r.setAttribute('x', b.x - 3); r.setAttribute('y', b.y - 2); r.setAttribute('width', b.width + 6); r.setAttribute('height', b.height + 4); r.setAttribute('rx', 3); r.setAttribute('class', 'pill'); t.parentNode.insertBefore(r, t); }); };
  const defs = `<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="ahp"/></marker></defs>`;
  /* ---------- course figures ----------
     Each figure is F.<id> = () => svg(width, height, inner, caption). Use box(), arrow(), txt()
     and ptxt() so colors follow the theme; every string passes through T() for translation. */
  F.fig_example = () => {
    let s = defs;
    s += box(20, 40, 150, 54, ['Principal', 'starting amount'], 'hi') + arrow(170, 67, 240, 67, '', 'rate × time') + box(240, 40, 150, 54, ['Growth', 'compounding']) + arrow(390, 67, 460, 67) + box(460, 40, 160, 54, ['Final amount', 'principal × factor']);
    return svg(640, 130, s, 'Compounding multiplies the principal by a growth factor.');
  };
})();
