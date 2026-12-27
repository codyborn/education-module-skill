---
name: education-module
description: Build a Brilliant-style interactive learning site (modules of short lessons with figures, live widgets, hint-first check questions, spaced review, a skill map and a final check) and publish it as an Artifact. Use when asked to create a course, ramp-up guide, onboarding curriculum, education modules or a learning app that teaches a technical system, or to add a module or lesson to one built this way. Ships a working template (index.html shell, widget/figure/banner libraries, optional translation layer and coverage checker).
---

# Education modules

Builds a self-contained learning site: a home page of module cards, each module a sequence of lessons, each lesson a few short pages with a figure or a live widget, then a check and a recap. The site teaches by asking: readers predict before they play with a widget, get a hint instead of the answer on a first miss, meet earlier questions again in spaced review, and earn levels on a skill map. Progress and the chosen language persist in the reader's browser.

**Not this skill:** if the user wants to be taught or quizzed live in the chat ("teach me", "quiz me", "drill me"), tutor them directly instead of building a site. Ask one question per message and stop after it. When they miss, ask a narrower question that exposes the gap before explaining; explain directly only after two or three misses, then re-test from another angle. Raise a skill level only after two independent correct checks, one of them later recall. If the request is ambiguous, ask once: "a site to keep, or should I teach you this now?"

## Start from the template

Copy `template/` (next to this file) into a working folder in the session scratchpad, e.g. `<scratchpad>/<course-slug>/`. Never edit the template in place.

| File | What it is | You change |
|---|---|---|
| `index.html` | Shell: layout, theme (light/dark), rail navigation, home, module and lesson renderers, quiz, progress, language toggle | Script list, one palette line per module, nothing else unless the design must change |
| `content-meta.js` | Course title, subtitle, home heading, how-to lines, optional comparison table, storage key | Everything |
| `content-<module>.js` | One module: lessons, pages, quiz, recap, reading links | One file per module |
| `widgets.js` | Widget helpers (`el`, `slider`, `seg`, `stat`, `note`, `fmt`, `lineChart`) and widgets | Add `W.<id>` widgets and their `W.titles` entries |
| `figures.js` | SVG figure helpers (`svg`, `box`, `arrow`, `txt`, `ptxt`) and figures | Add `F.fig_<id>` figures |
| `banners.js` | One hero (600×200) and one icon (24×24) per module | Add `HERO`, `ICON` and `LABEL` entries per module id |
| `i18n.js`, `i18n-ru.js` | Optional second language; English strings are the keys | Delete both, or fill the table |
| `tools/check-i18n.js` | jsdom coverage check for the translation table | Run it, don't edit |

For each new module id, add to `index.html`'s CSS one `.shell[data-module="<id>"]` line and one `.mod-<id>` line, mapped to a palette slot (`--m-intro`, `--m-m2` … `--m-m5`, each with light and dark values). Then add a `<script src="content-<id>.js">` tag after the other content scripts.

## Plan the course first

1. **Audience and outcome.** One sentence each. Who reads it, and what they can do afterwards.
2. **Sources.** Read the real code, docs and notes the course teaches before writing. Every claim must trace to a source; never invent constants or behavior.
3. **Outline.** Usually 3–6 modules. Start with a general module that builds vocabulary, then one module per system or topic, then an advanced module. Aim for 5–9 lessons per module and 3–6 pages per lesson, 4–6 minutes each.
4. **One widget per lesson** where the concept has a knob a reader can turn. One figure for each concept that has a shape.

Show the outline to the user before writing pages when the scope is large.

## Teach by asking

Ideas adapted from Socratic tutoring (Jane Street's socratic-tutor skill). The template implements the mechanics; the content has to earn them.

- **Question types.** Write check questions that make the reader predict an outcome, explain why, find the flaw in a plausible but wrong claim, apply an idea to a new case, or connect two ideas. At most one plain recall question per lesson.
- **Hints, not answers.** Give each check question a `hint`: a narrower question or pointer that exposes the mistake without naming the answer. A first miss shows the hint and keeps the options open. A second miss reveals the answer and its `why`, and that lesson is not counted as first-try correct.
- **Predict first.** On a widget page, an optional `predict` question locks the widget until the reader commits to a guess. Use it where intuition is usually wrong; keep it to one line so the page still fits.
- **Levels are earned.** The skill map on the home page scores each lesson 0 to 5: not started, opened, completed, every check right on the first try, recalled in a spaced review at least 12 hours later, then right in the module's final check. A missed review drops the lesson back to completed until a later review passes.
- **Spaced review.** Each lesson's check page adds up to two questions from earlier finished lessons that are due (weakest and oldest first, one day apart, four days once retained). Reviews rotate through a lesson's questions by day, so give every lesson at least two check questions that test the same idea from different angles.
- **Final check and test-out.** A module's optional `final` list appears on the module page: one try per question, no hints. Include one question per lesson plus one that connects lessons, and list the lessons each one `covers`. Passing it marks the module complete, so a reader who already knows the material can test out; a miss names the lessons to revisit.
- **Feedback is plain.** "Correct." or "Not quite." plus the reason. No praise words and no "great try".

## Lesson anatomy (the content schema)

```js
window.COURSE.push({
  id, short, title, blurb,                 // module card
  lessons: [{
    id, title, minutes,
    learn: 'One sentence: what this lesson teaches.',
    pages: [
      { title, body: `<p>…</p><ul><li><b>Term</b>: one sentence.</li></ul>` },
      { title, figure: 'fig_x', body: `…` },                 // static SVG above the text
      { title: 'Try it: …', widget: 'w_x', body: `<p>One line on what to move and what to watch.</p>` },
    ],
    // a content page may add predict: { q, options, answer, why } to lock its widget until the reader guesses
    quiz: [{ q, options: [...], answer: <index>, hint: 'A narrower question, not the answer.', why: 'Why the answer is right.' }],  // 2+ per lesson
    recap: ['2–3 one-sentence takeaways'],
    recapLine: 'The single sentence to remember.',
    read: [{ path: 'repo/relative/path', note: 'what to look at there' }],   // optional
  }],
  final: [{ q, options, answer, why, covers: ['lessonId', ...] }],   // optional module-level final check
});
```

Body HTML may use `<p>`, `<ul>`, `<b>`, `<code>`, `<p class="formula">`, and callouts:
`<div class="callout why"><span class="ct">Why this matters</span>…</div>` and
`<div class="callout mistake"><span class="ct">Common mistake</span>…</div>`.

## Copy rules

Keep these unless the user says otherwise.

- **Short.** At most about 80 words of body per page. One-sentence bullets. A page explains one idea.
- **Bold the term, then define it** in a sentence: `<b>Exact-in</b>: the input is fixed and the router maximizes output.`
- **No parentheticals and no em-dashes.** Split the sentence instead.
- **Evergreen.** No dates, PR or ticket numbers, dashboard metrics, volumes, instance types, rollout status, or "shipping soon". Describe how things work, in the present tense. Structural constants (intervals, sizes, formula parameters) are fine.
- **Use the domain's own terms** consistently. If the user has a preferred term, use it everywhere, including figures and widgets.
- **Widgets use real formulas with illustrative numbers.** Say so on the home page. Every widget gets a "How to read this widget" note (`note(...)`).
- **Quiz answers explain themselves.** `why` says why the right answer is right, not just which one it is.
- **Hints never give the answer away.** A hint points at the part of the formula, code path or figure that decides the question.
- **No internal scaffolding on the page.** Nothing like "built from X notes", provenance blurbs or meta commentary about the course.

## Widgets, figures, banners

- **Widget:** `W.w_<id> = function (root) { … }` builds its controls with `slider`, `seg` and `stat`, recomputes in one `render()`, and appends a `note()`. Register its title in `W.titles`. Keep every reader-facing string inside `T()`/`TF()` so translation covers it. Use `lineChart` for anything plotted to scale.
- **Figure:** `F.fig_<id> = () => svg(w, h, inner, caption)` built from `box`, `arrow`, `txt` and `ptxt` so colors follow the theme. Put labels that sit on lines in `ptxt` (the shell draws a pill behind them). Text must never overlap shapes or other text; check both themes.
- **Banner:** one hero and one icon per module, drawn in the module palette classes (`bbg`, `flow f1`, `pool`, `tok in/out`, `chunk`, `i1`–`i3`). Give each a `LABEL` alt text. Subtle motion (`animateMotion` dots) is welcome; keep it decorative.

## Optional second language

English stays the source. `i18n-ru.js` (or another table registered on `window.I18N.tables[lang]`, with the language added to `I.langs` in `i18n.js`) maps each English string or whole HTML snippet to its translation, with a glossary in the file header. Tags, code, addresses, numbers and formulas stay as in the key. After any copy change, add the matching translation and run:

```
NODE_PATH=<a node_modules with jsdom> node tools/check-i18n.js <site dir> --lang ru
```

It must report 0 untranslated strings. Drop the table and its script tag for an English-only course.

## Check before publishing

1. **Render.** Load the site in jsdom (or a browser) with every script inlined, visit home, every module and every lesson page, and exercise every widget control. Also walk the teaching flows once: a wrong answer shows the hint, a second miss reveals the answer, a prediction unlocks its widget, the final check scores and marks lessons complete, and (with finished lessons aged past 12 hours in localStorage) the review questions appear. There should be no errors other than jsdom's "Not implemented: scrollTo". The template's `tools/check-i18n.js` shows how to do this.
2. **No-scroll fit.** At a laptop viewport (about 1280×800), each lesson page's text plus its figure or widget fits without scrolling, in every language. Trim copy before shrinking type.
3. **Facts.** Spot-check every constant and code path against the sources.

## Publish

Publish with the Artifact tool: `index.html` as the page, and every `.js` file passed in `files` as a supporting file under its own name. For a new course, follow the Artifact tool's own steps first (its quickstart and design guidance). To update an existing course, republish to the same URL and send only the changed files. Give the user the link and mention that it is private until shared.

Record the course in memory: its URL, where the source folder lives, and any copy rules the user adds. Scratchpads are temporary, so for a course that will be edited again, offer to keep the source in a repository or the user's notes.
