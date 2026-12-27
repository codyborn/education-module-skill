/* One module. Add a file per module and a <script> tag for it in index.html, plus a
   .mod-<id> and .shell[data-module="<id>"] palette line in index.html's CSS. */
window.COURSE = window.COURSE || [];
window.COURSE.push({
  id: 'intro',
  short: 'Basics',
  title: 'How compounding works',
  blurb: 'Why money grows faster than linearly, and what the rate, the period and the time each do.',
  lessons: [
    {
      id: 'i1', title: 'What compounding is', minutes: 4,
      learn: 'The growth formula, and why the period matters less than the rate.',
      pages: [
        { title: 'Interest on interest', figure: 'fig_example', body: `
<p>Compounding pays interest on earlier interest, so growth speeds up over time.</p>
<ul>
<li><b>Rate</b>: the share added each year.</li>
<li><b>Period</b>: how often interest is added.</li>
<li><b>Time</b>: how many periods pass.</li>
</ul>
<p class="formula">final = principal × (1 + r/k)^(k·t)</p>` },
        { title: 'Try it: rate vs time', widget: 'w_example', body: `<p>Move the rate and the years, then switch to monthly and compare.</p>`,
          // optional: the reader commits to a prediction before the widget unlocks
          predict: { q: 'Before you touch it: which adds more to $100 at 5%, ten extra years or monthly compounding?', options: ['Ten extra years', 'Monthly compounding', 'About the same'], answer: 0, why: 'Time sits in the exponent. Monthly compounding only nudges the base.' } },
        { title: 'What matters most', body: `
<p>Doubling the time does more than doubling the period count.</p>
<div class="callout why"><span class="ct">Why this matters</span>Long horizons dominate the outcome, so start early.</div>
<div class="callout mistake"><span class="ct">Common mistake</span>Treating monthly compounding as twelve times the yearly rate.</div>` },
      ],
      quiz: [
        { q: 'Which change grows $100 the most over 10 years at 5%?', options: ['Monthly instead of yearly', 'Twenty years instead of ten', 'Both the same'], answer: 1,
          hint: 'Which of the two sits in the exponent of the formula?', why: 'Time is in the exponent; the period only nudges the base.' },
        { q: 'A friend says monthly compounding at 12% a year means 12% a month. What is wrong with that?', options: ['Nothing, it is right', 'The yearly rate is split across the periods, so it is 1% a month', 'Monthly compounding means 144% a year'], answer: 1,
          hint: 'In the formula, what happens to r when k is 12?', why: 'The formula divides r by k, so each month adds r/12.' },
      ],
      recap: ['Compounding pays interest on interest.', 'Rate and time matter far more than the period.'],
      recapLine: 'Growth is exponential in time, so horizon beats frequency.',
      read: [{ path: 'docs/compounding.md', note: 'optional: a source file or doc the reader can open next' }],
    },
    {
      id: 'i2', title: 'Doubling time', minutes: 3,
      learn: 'How to estimate how long money takes to double.',
      pages: [
        { title: 'The rule of 72', body: `
<p>Divide 72 by the yearly rate in percent to estimate the years to double.</p>
<p class="formula">years to double ≈ 72 / rate</p>
<div class="callout mistake"><span class="ct">Common mistake</span>Using the rate as a decimal. At 6%, divide by 6, not 0.06.</div>` },
      ],
      quiz: [
        { q: 'Roughly how long does money take to double at 8% a year?', options: ['About 5 years', 'About 9 years', 'About 14 years'], answer: 1,
          hint: 'Divide 72 by the rate in percent.', why: '72 / 8 = 9 years.' },
        { q: 'Money doubled in 12 years. What rate does the rule of 72 imply?', options: ['6%', '12%', '8.6%'], answer: 0,
          hint: 'Run the rule backwards: rate = 72 / years.', why: '72 / 12 = 6%.' },
      ],
      recap: ['Years to double is about 72 divided by the rate in percent.'],
      recapLine: 'Divide 72 by the rate to get the doubling time.',
    },
  ],
  // optional: mixed final check on the module page. One question per lesson plus one that
  // connects them; covers lists the lessons each question tests. Passing it marks the module complete.
  final: [
    { q: 'Which matters most for growth over 30 years?', options: ['Monthly vs yearly compounding', 'The number of years', 'The starting amount'], answer: 1, why: 'Time is the exponent.', covers: ['i1'] },
    { q: 'At 9% a year, about how long until money doubles?', options: ['8 years', '9 years', '6 years'], answer: 0, why: '72 / 9 = 8.', covers: ['i2'] },
    { q: 'About how much does $100 become at 6% a year after 24 years?', options: ['About $244', 'About $400', 'About $600'], answer: 1, why: 'At 6% money doubles every 12 years, so 24 years is two doublings: $100 to $200 to $400.', covers: ['i1', 'i2'] },
  ],
});
