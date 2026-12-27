/* Course-level settings read by index.html and i18n.js. Load this first. */
window.COURSE_META = {
  title: 'Course title',
  subtitle: 'One line on what the reader will learn',
  eyebrow: 'Internal learning page',
  heading: 'The question this course answers',
  storageKey: 'my-course',            // localStorage namespace for progress and language
  howto: [
    'Each lesson is a few short pages: a goal, a figure or a live widget, callouts, then a check and a recap.',
    'Widget numbers are illustrative; the formulas are real.',
    '',                                  // optional third line, e.g. where file paths are relative to
  ],
  // Optional comparison table on the home page; remove to hide it.
  compare: { title: 'Options side by side', cols: ['Option A', 'Option B'], rows: [['speed', 'fast', 'slow'], ['cost', 'high', 'low']] },
};
