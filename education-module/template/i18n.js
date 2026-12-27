/* Runtime for the language switch. English strings in the source files are the keys;
   translation tables register themselves on window.I18N.tables[lang]. t(s) looks a
   string up in the active table and falls back to the English source. tf(s, vars)
   does the same and then fills {name} placeholders. */
(function () {
  'use strict';
  const LANG_KEY = ((window.COURSE_META && window.COURSE_META.storageKey) || 'course') + '.lang';
  const I = (window.I18N = window.I18N || {});
  I.tables = I.tables || {};
  I.keep = I.keep || {};
  I.langs = ['en', 'ru'];
  I.missing = new Set();
  I.seen = new Set();
  I.record = false;
  let lang = 'en';
  try { const s = localStorage.getItem(LANG_KEY); if (s && I.langs.includes(s)) lang = s; } catch (e) {}
  I.lang = () => lang;
  I.setLang = (l) => {
    if (!I.langs.includes(l) || l === lang) return false;
    lang = l;
    try { localStorage.setItem(LANG_KEY, l); } catch (e) {}
    I.apply();
    return true;
  };
  I.apply = () => { const r = document.documentElement; r.setAttribute('lang', lang); r.setAttribute('data-lang', lang); };
  const hasLetters = (s) => /[A-Za-z]/.test(s);
  window.t = (s) => {
    if (s === undefined || s === null) return s;
    s = String(s);
    if (I.record && hasLetters(s)) I.seen.add(s);
    if (lang === 'en') return s;
    const tb = I.tables[lang];
    if (!tb) return s;
    const r = tb[s];
    if (r !== undefined) return r;
    if (hasLetters(s) && !I.keep[s]) I.missing.add(s);
    return s;
  };
  window.tf = (s, vars) => window.t(s).replace(/\{(\w+)\}/g, (m, k) => (vars && k in vars ? vars[k] : m));
  /* plural helper: picks the right form for a count. forms = [one, few, many] for ru; [one, other] for en */
  /* returns the English form for this count; pass the result through t() or tf() */
  window.tn = (n, forms) => {
    if (lang === 'ru') { const m10 = n % 10, m100 = n % 100; if (m10 === 1 && m100 !== 11) return forms[0]; if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return forms[1]; return forms[2] || forms[1]; }
    return n === 1 ? forms[0] : forms[1];
  };
})();
