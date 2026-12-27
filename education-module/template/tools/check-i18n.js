/* Build-time coverage check for the course translations.
   Usage: node check-i18n.js <site dir> [--dump keys.json] [--lang ru]
   Collects every reader-facing English string three ways and reports which ones the
   translation table lacks:
     1. static: literal arguments of t()/tf()/T()/TF()/window.t()/tn()/TN() in every script
     2. data: a walk over window.COURSE (titles, learn lines, bodies, quizzes, recaps, read notes, module meta)
     3. runtime: the whole site rendered in jsdom, every route visited, every figure drawn,
        every widget control exercised, with t() recording what it was asked for
   Exit code 1 when anything is missing. */
const fs = require('fs');
const path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');

const dir = path.resolve(process.argv[2] || '.');
const args = process.argv.slice(3);
const dumpPath = args.includes('--dump') ? args[args.indexOf('--dump') + 1] : null;
const lang = args.includes('--lang') ? args[args.indexOf('--lang') + 1] : 'ru';
const read = (f) => fs.readFileSync(path.join(dir, f), 'utf8');

const html = read('index.html');
const scriptFiles = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
const inline = html.match(/<script>([\s\S]*?)<\/script>/)[1];

/* 1. static literals */
const bySource = {};
const add = (src, key) => { if (!/[A-Za-z]/.test(key)) return; (bySource[src] = bySource[src] || new Set()).add(key); };
const unescape = (q, body) => body.replace(/\\(['"`\\])/g, '$1').replace(/\\n/g, '\n');
function staticScan(src, code) {
  // every string literal inside the balanced argument list of a t()/tf()/T()/TF() call, so ternaries and
  // lookup objects passed to the translator are covered too
  const re = /(?:^|[^A-Za-z0-9_$.])(?:window\.)?(?:t|tf|T|TF)\(/g;
  let m; while ((m = re.exec(code))) {
    let i = m.index + m[0].length, depth = 1, q = null; const start = i;
    for (; i < code.length && depth > 0; i++) { const c = code[i]; if (q) { if (c === '\\') i++; else if (c === q) q = null; } else if (c === "'" || c === '"' || c === '`') q = c; else if (c === '(') depth++; else if (c === ')') depth--; }
    const span = code.slice(start, i - 1);
    const re3 = /(['"])((?:\\.|(?!\1)[^\\])*)\1/g; let k; while ((k = re3.exec(span))) { if (/\$\{/.test(k[2])) continue; add(src, unescape(k[1], k[2])); }
  }
  const re2 = /(?:^|[^A-Za-z0-9_$.])(?:window\.)?(?:tn|TN)\(\s*[^,]+,\s*\[([^\]]*)\]/g;
  while ((m = re2.exec(code))) { const re3 = /(['"])((?:\\.|(?!\1)[^\\])*)\1/g; let k; while ((k = re3.exec(m[1]))) add(src, unescape(k[1], k[2])); }
}
staticScan('index.html', inline);
scriptFiles.forEach((f) => { if (!/^i18n/.test(f)) staticScan(f, read(f)); });

/* 2 + 3. run the site in jsdom */
const vc = new VirtualConsole();
const consoleErrors = [];
vc.on('jsdomError', (e) => { consoleErrors.push(String(e && e.message || e)); });
vc.on('error', (...a) => consoleErrors.push(a.join(' ')));
let doc = html.replace(/<script src="([^"]+)"><\/script>/g, (m, f) => '<script>' + read(f).replace(/<\/script>/g, '<\\/script>') + '</script>');
// do not let the page pick a stored language: the check records English keys
const dom = new JSDOM(doc, { runScripts: 'dangerously', url: 'http://localhost/course/', pretendToBeVisual: true, virtualConsole: vc });
const w = dom.window;
w.scrollTo = () => {};
if (!w.CSS) w.CSS = { escape: (s) => s.replace(/([^A-Za-z0-9_-])/g, '\\$1') };
const I = w.I18N;
if (!I || typeof w.t !== 'function') { console.error('i18n runtime not found'); process.exit(2); }
I.setLang('en');
I.record = true;

const tick = () => new Promise((r) => setTimeout(r, 0));
const collect = (src, fn) => { I.seen.clear(); fn(); I.seen.forEach((k) => add(src, k)); };

(async () => {
  const COURSE = w.COURSE;
  /* content walk */
  COURSE.forEach((m) => {
    const src = 'content:' + m.id;
    [m.short, m.title, m.blurb].forEach((k) => add(src, k));
    m.lessons.forEach((l) => {
      add(src, l.title); add(src, l.learn);
      const qa = (q) => { add(src, q.q); q.options.forEach((o) => add(src, o)); add(src, q.why); if (q.hint) add(src, q.hint); };
      (l.pages || []).forEach((p) => { add(src, p.title); add(src, p.body); if (p.predict) qa(p.predict); });
      (l.quiz || []).forEach(qa);
      (l.recap || []).forEach((r) => add(src, r)); if (l.recapLine) add(src, l.recapLine);
      (l.read || []).forEach((r) => add(src, r.note));
    });
    (m.final || []).forEach((q) => { add(src, q.q); q.options.forEach((o) => add(src, o)); add(src, q.why); });
  });
  /* figures */
  Object.keys(w.Figures).forEach((f) => { if (f === 'decorate') return; collect('figures.js:' + f, () => w.Figures[f]()); });
  /* banners */
  if (w.Banners) COURSE.forEach((m) => collect('banners.js', () => { w.Banners.hero(m.id); w.Banners.icon(m.id); }));
  /* routes: home, modules, every lesson page; exercise widgets */
  const routes = ['#/'].concat(COURSE.map((m) => '#/m/' + m.id));
  COURSE.forEach((m) => m.lessons.forEach((l) => { const np = (l.pages || []).length + (l.quiz && l.quiz.length ? 1 : 0) + 1; for (let i = 1; i <= np; i++) routes.push('#/l/' + l.id + '/' + i); }));
  let widgets = 0;
  for (const r of routes) {
    I.seen.clear();
    w.location.hash = r; await tick(); await tick();
    const root = w.document.getElementById('widget-root');
    if (root) {
      widgets++;
      const fire = (el, ev) => el.dispatchEvent(new w.Event(ev, { bubbles: true }));
      root.querySelectorAll('input[type=range]').forEach((i) => { const v0 = i.value; [i.min, String((+i.min + +i.max) / 2), i.max, v0].forEach((v) => { i.value = v; fire(i, 'input'); }); });
      root.querySelectorAll('input[type=checkbox]').forEach((c) => { c.checked = !c.checked; fire(c, 'change'); c.checked = !c.checked; fire(c, 'change'); });
      // every seg option, then back to the first
      root.querySelectorAll('.wseg').forEach((g) => { const bs = [...g.querySelectorAll('.wsegb')]; bs.forEach((b) => b.click()); if (bs[0]) bs[0].click(); });
      // all checkboxes on at once, then off
      root.querySelectorAll('input[type=checkbox]').forEach((c) => { c.checked = true; fire(c, 'change'); });
      root.querySelectorAll('input[type=checkbox]').forEach((c) => { c.checked = false; fire(c, 'change'); });
      root.querySelectorAll('button.wbtn').forEach((b) => { for (let k = 0; k < 3; k++) if (!b.disabled) b.click(); });
      // quiz: answer every question with option 0 then clear
    }
    if (r.endsWith('/' + ((w.document.querySelectorAll('.stepbar .dot') || []).length)) && w.document.querySelector('.q')) {
      // nothing: answered state strings are static literals
    }
    I.seen.forEach((k) => add('runtime:' + (root ? 'widget' : 'page'), k));
  }
  // answered quiz (right and wrong) and completed-lesson chrome, by clicking like a reader would
  const firstQuiz = COURSE[0].lessons[0];
  I.seen.clear();
  w.location.hash = '#/l/' + firstQuiz.id + '/' + (firstQuiz.pages.length + 1); await tick();
  const opts = [...w.document.querySelectorAll('.q')].map((q) => [...q.querySelectorAll('.opt')]);
  if (opts[0]) opts[0][firstQuiz.quiz[0].answer].click(); await tick();
  w.location.hash = '#/l/' + COURSE[0].lessons[1].id + '/' + (COURSE[0].lessons[1].pages.length + 1); await tick();
  const o2 = w.document.querySelector('.q .opt'); if (o2) { const wrong = [...w.document.querySelectorAll('.q .opt')].find((b, i) => i !== COURSE[0].lessons[1].quiz[0].answer); (wrong || o2).click(); } await tick();
  w.location.hash = '#/l/' + firstQuiz.id + '/' + (firstQuiz.pages.length + 2); await tick();
  const md = w.document.getElementById('markdone'); if (md) md.click(); await tick();
  w.location.hash = '#/l/' + firstQuiz.id + '/' + (firstQuiz.pages.length + 2); await tick(); await tick();
  w.location.hash = '#/'; await tick();
  w.location.hash = '#/m/' + COURSE[0].id; await tick();
  I.seen.forEach((k) => add('runtime:page', k));

  /* compare */
  const table = I.tables[lang] || {};
  const keep = I.keep || {};
  const all = new Map();
  Object.keys(bySource).forEach((src) => bySource[src].forEach((k) => { if (!all.has(k)) all.set(k, src); }));
  const missing = [...all.keys()].filter((k) => !(k in table) && !keep[k]);
  const unused = Object.keys(table).filter((k) => !all.has(k));
  const keptUsed = Object.keys(keep).filter((k) => all.has(k));
  console.log(`language ${lang}: ${all.size} strings found, ${Object.keys(table).length} translated, ${keptUsed.length} deliberately kept in English, ${missing.length} missing, ${unused.length} unused table entries, ${widgets} widget pages exercised`);
  if (missing.length) { console.log('\nMISSING:'); missing.forEach((k) => console.log('  [' + all.get(k) + '] ' + JSON.stringify(k.length > 140 ? k.slice(0, 140) + '…' : k))); }
  if (unused.length) { console.log('\nUNUSED (in table, never rendered):'); unused.forEach((k) => console.log('  ' + JSON.stringify(k.length > 140 ? k.slice(0, 140) + '…' : k))); }
  if (consoleErrors.length) { console.log('\nCONSOLE ERRORS during the jsdom run:'); consoleErrors.slice(0, 20).forEach((e) => console.log('  ' + e.slice(0, 200))); }
  if (dumpPath) { const out = {}; Object.keys(bySource).forEach((src) => { out[src] = [...bySource[src]]; }); fs.writeFileSync(dumpPath, JSON.stringify(out, null, 1)); console.log('keys dumped to ' + dumpPath); }
  process.exit(missing.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
