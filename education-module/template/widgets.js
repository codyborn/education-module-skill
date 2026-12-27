/* Widget library for the course. Every widget is a function (root) that builds its own
   DOM inside root and wires its inputs. */
(function () {
  'use strict';
  const W = (window.Widgets = {});
  const T = (x) => window.t(x), TF = (x, v) => window.tf(x, v), TN = (n, f) => window.tn(n, f);
  // R marks a label that is already translated (built with TF) so the helpers do not look it up again
  const R = (s) => ({ raw: s }), L = (x) => (x && x.raw !== undefined ? x.raw : T(x));

  /* ---------- math helpers ---------- */
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const fmt = (n, d) => {
    if (!isFinite(n)) return 'n/a';
    if (d === undefined) d = Math.abs(n) >= 1000 ? 0 : Math.abs(n) >= 10 ? 2 : 4;
    return n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  };
  const usd = (n) => '$' + fmt(n, 0);
  const bps = (n) => fmt(n, 2) + ' bps';
  const el = (tag, attrs, children) => {
    const e = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      if (k === 'class') e.className = attrs[k];
      else if (k === 'html') e.innerHTML = attrs[k];
      else if (k === 'text') e.textContent = attrs[k];
      else e.setAttribute(k, attrs[k]);
    }
    if (children) children.forEach((c) => c && e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c));
    return e;
  };
  const slider = (id, label, min, max, step, value, fmtFn) => {
    const out = el('output', { class: 'wv', for: id });
    const inp = el('input', { type: 'range', id, min, max, step, value });
    const wrap = el('label', { class: 'wslider', for: id }, [el('span', { class: 'wl', text: L(label) }), inp, out]);
    const render = () => { out.textContent = fmtFn ? fmtFn(+inp.value) : inp.value; };
    inp.addEventListener('input', render); render();
    return { wrap, inp, render };
  };
  const seg = (id, label, options, value) => {
    const wrap = el('div', { class: 'wseg', role: 'group', 'aria-label': T(label) });
    wrap.appendChild(el('span', { class: 'wl', text: L(label) }));
    const btns = options.map((o) => el('button', { type: 'button', class: 'wsegb' + (o.v === value ? ' on' : ''), 'data-v': o.v, id: id + '-' + o.v, text: T(o.l) }));
    btns.forEach((b) => wrap.appendChild(b));
    const api = { wrap, value, onchange: null };
    btns.forEach((b) => b.addEventListener('click', () => {
      api.value = b.dataset.v; btns.forEach((x) => x.classList.toggle('on', x === b)); api.onchange && api.onchange(api.value);
    }));
    return api;
  };
  const stat = (label, valueHtml, cls) => el('div', { class: 'wstat' + (cls ? ' ' + cls : '') }, [el('span', { class: 'wsl', text: L(label) }), el('span', { class: 'wsv', html: valueHtml })]);
  const note = (html) => el('details', { class: 'wnote' }, [el('summary', { text: T('How to read this widget') }), el('p', { html: T(html) })]);

  /* ---------- svg chart helper (to scale) ---------- */
  function lineChart(opts) {
    const w = opts.width || 560, h = opts.height || 220, pad = { l: 56, r: 16, t: 14, b: 34 };
    const xs = opts.series.flatMap((s) => s.pts.map((p) => p[0]));
    const ys = opts.series.flatMap((s) => s.pts.map((p) => p[1]));
    const xmin = opts.xmin !== undefined ? opts.xmin : Math.min(...xs), xmax = opts.xmax !== undefined ? opts.xmax : Math.max(...xs);
    let ymin = opts.ymin !== undefined ? opts.ymin : Math.min(...ys), ymax = opts.ymax !== undefined ? opts.ymax : Math.max(...ys);
    if (ymax === ymin) { ymax = ymin + 1; }
    const X = (v) => pad.l + ((v - xmin) / (xmax - xmin)) * (w - pad.l - pad.r);
    const Y = (v) => h - pad.b - ((Math.min(ymax, Math.max(ymin, v)) - ymin) / (ymax - ymin)) * (h - pad.t - pad.b);
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`); svg.setAttribute('class', 'wchart'); svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', T(opts.label || 'chart'));
    const g = (tag, a) => { const n = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in a) n.setAttribute(k, a[k]); svg.appendChild(n); return n; };
    // grid + ticks
    const nt = 4;
    for (let i = 0; i <= nt; i++) {
      const yv = ymin + ((ymax - ymin) * i) / nt, xv = xmin + ((xmax - xmin) * i) / nt;
      g('line', { x1: pad.l, x2: w - pad.r, y1: Y(yv), y2: Y(yv), class: 'cgrid' });
      const ty = g('text', { x: pad.l - 6, y: Y(yv) + 4, class: 'ctick', 'text-anchor': 'end' }); ty.textContent = (opts.yfmt || fmt)(yv);
      const tx = g('text', { x: X(xv), y: h - pad.b + 16, class: 'ctick', 'text-anchor': 'middle' }); tx.textContent = (opts.xfmt || fmt)(xv);
    }
    g('line', { x1: pad.l, x2: pad.l, y1: pad.t, y2: h - pad.b, class: 'caxis' });
    g('line', { x1: pad.l, x2: w - pad.r, y1: h - pad.b, y2: h - pad.b, class: 'caxis' });
    if (opts.xlabel) { const t = g('text', { x: (pad.l + w - pad.r) / 2, y: h - 4, class: 'clabel', 'text-anchor': 'middle' }); t.textContent = T(opts.xlabel); }
    if (opts.ylabel) { const t = g('text', { x: pad.l + 4, y: pad.t + 10, class: 'pl clabel' }); t.textContent = T(opts.ylabel); }
    opts.series.forEach((s) => {
      if (s.area) {
        const d = s.pts.map((p, i) => (i ? 'L' : 'M') + X(p[0]) + ' ' + Y(p[1])).join(' ') + ` L${X(s.pts[s.pts.length - 1][0])} ${Y(ymin)} L${X(s.pts[0][0])} ${Y(ymin)} Z`;
        g('path', { d, class: 'carea ' + (s.cls || '') });
      }
      const d = s.pts.map((p, i) => (i ? 'L' : 'M') + X(p[0]) + ' ' + Y(p[1])).join(' ');
      g('path', { d, class: 'cline ' + (s.cls || ''), fill: 'none' });
    });
    (opts.marks || []).forEach((m) => {
      if (m.x !== undefined && m.y === undefined) g('line', { x1: X(m.x), x2: X(m.x), y1: pad.t, y2: h - pad.b, class: 'cmark ' + (m.cls || '') });
      else { g('circle', { cx: X(m.x), cy: Y(m.y), r: 5, class: 'cdot ' + (m.cls || '') }); }
      if (m.label) { const t = g('text', { x: X(m.x) + 8, y: (m.y !== undefined ? Y(m.y) : pad.t + 12) - 8, class: 'pl clabel ' + (m.cls || '') }); t.textContent = T(m.label); }
    });
    setTimeout(() => { if (window.Figures && window.Figures.decorate && svg.isConnected) window.Figures.decorate(svg); }, 0);
    return svg;
  }

  W._chart = lineChart; // reusable to-scale line chart: lineChart({series:[{pts:[[x,y]],cls}], label, xfmt, yfmt})

  /* ---------- course widgets ----------
     Each widget is W.<id> = function (root) { ... } that builds its own DOM in root.
     Register a short reader-facing title for each in W.titles; the lesson page shows it. */
  W.titles = {
    w_example: 'Compound growth: rate vs time',
  };

  // Example: two sliders, a segmented control, live stats and a "how to read this" note.
  W.w_example = function (root) {
    const mode = seg('ex-mode', 'Compounding', [{ v: 'yearly', l: 'Yearly' }, { v: 'monthly', l: 'Monthly' }], 'yearly');
    const rate = slider('ex-rate', 'Annual rate', 0, 20, 0.5, 5, (v) => fmt(v, 1) + '%');
    const years = slider('ex-years', 'Years', 1, 40, 1, 10, (v) => fmt(v, 0));
    const stats = el('div', { class: 'wstats' });
    const n = note('Growth = (1 + r/k)^(k·t), where k is the number of compounding periods per year.');
    root.append(el('div', { class: 'wctl' }, [mode.wrap, rate.wrap, years.wrap]), stats, n);
    const render = () => {
      const r = +rate.inp.value / 100, t = +years.inp.value, k = mode.value === 'monthly' ? 12 : 1;
      const g = Math.pow(1 + r / k, k * t);
      stats.innerHTML = '';
      stats.append(stat('$100 becomes', '$' + fmt(100 * g, 2), 'hi'), stat('Growth factor', fmt(g, 3) + '×'));
    };
    mode.onchange = render; rate.inp.addEventListener('input', render); years.inp.addEventListener('input', render); render();
  };
})();
