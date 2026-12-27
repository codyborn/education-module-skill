# education-module (Claude Code skill)

A Claude Code skill that builds a Brilliant-style interactive course on a technical topic. You get a self-contained site: modules of short lessons with figures, live widgets, check questions, spaced review and a skill map.

## Install

```bash
git clone https://github.com/codyborn/education-module-skill.git
mkdir -p ~/.claude/skills
ln -s "$(pwd)/education-module-skill/education-module" ~/.claude/skills/education-module
```

## Usage

Point it at your sources and say who the course is for:

```
Build a course that ramps new engineers up on our billing service. Source is at ~/repos/billing.
```

It also triggers on requests for a ramp-up guide, an onboarding curriculum, or a new module or lesson in a course it already built.

## How the courses teach

- **Predict first.** A widget can stay locked until the reader commits to a guess.
- **Hints before answers.** A first miss shows a hint. A second miss shows the answer and why.
- **Spaced review.** Questions from finished lessons come back in later lessons, starting 12 hours after the reader answers them.
- **Earned levels.** Each lesson scores 0 to 5 on a skill map, and the top levels require later recall.
- **Test-out.** Passing a module's final check marks it complete.

Progress is saved in the reader's browser. There is no backend or build step.

## Try the template

Open `education-module/template/index.html` in a browser. It has a small sample course on compound interest.

## Publishing

The skill publishes to a Claude Artifact by default. The output is plain HTML and JS, so any static host works too.

## Layout

```
education-module/
  SKILL.md                  # planning, teaching, copy and publishing rules
  template/
    index.html              # shell: layout, theme, navigation, quiz, progress
    content-meta.js         # course title and settings
    content-intro.js        # sample module
    widgets.js              # widget helpers and a sample widget
    figures.js              # SVG figure helpers
    banners.js              # module art
    i18n.js, i18n-ru.js     # optional second language
    tools/check-i18n.js     # translation coverage check (needs jsdom)
```

## License

MIT
