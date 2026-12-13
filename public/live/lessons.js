// Live lessons: the slides the tutor drives on /tutor/live/ and the student follows on /live/.
// Everything here is original, written in SSAT style; nothing is an official SSAT item.
// Nothing about a particular student goes in this file (the repo is public). Score slides read the student's own
// score report, which the tutor loads on /tutor/live/ and which only the tutor and that student can fetch.
//
// A lesson: { id, exam, title, summary, slides: [...] }. Each slide has an id (never change one after a class has used it,
// answers are saved under it), a type, min (planned minutes), opt (true = skip if short on time), and notes (tutor only).
// Types:
//   title    { title, sub }
//   content  { title, html }
//   mc       { title, ctx?, stem, ch: [5 choices], a: index of the answer, why, section, category, topic }
//   poll     { title, stem, ch, multi? }           no right answer; the tutor sees what she picks
//   text     { title, stem, placeholder? }          she types, the tutor sees it as she types
//   scores   { title }                              her three section scores from the score report
//   breakdown{ title, section: 'quant'|'verbal'|'reading' }   one section by topic, with accuracy on the ones she answered
//   set      { title, minutes, qs: [mc questions] } a timed mini-section; she can skip, the tutor sees each pick live
//   board    { title, prompt? }                     a blank whiteboard (both can draw)
// Every slide has a drawing layer on top, so the tutor can circle things on her screen and see her scratch work.
(() => {
const F = (a, b) => `<span class="fr"><sup>${a}</sup>⁄<sub>${b}</sub></span>`;
const W = w => `<span class="vw">${w}</span>`;
const Q = 'Quantitative', V = 'Verbal';
const NUM = 'Number & operations', ALG = 'Algebra', GEO = 'Geometry & measurement', DAT = 'Data & probability', ANA = 'Analogies';
const an = 'Choose the pair related in the same way.';

const ssat1 = {
  id: 'ssat-1',
  exam: 'SSAT',
  title: 'SSAT 1 · Where your points are hiding',
  // "Homework from SSAT 1" on /tutor/student/ picks these (they must match drill tabs in /prep/homework.js)
  homework: [
    { kind: 'drill', path: '/SSAT_QUANT/', tab: 'Algebra' }, { kind: 'drill', path: '/SSAT_QUANT/', tab: 'Geometry' },
    { kind: 'drill', path: '/SSAT_VERBAL/', tab: 'Analogies' }, { kind: 'drill', path: '/SSAT_QUANT/', tab: 'Timed set' }
  ],
  homeworkNote: 'Use plug-in and pick-a-number. On the timed set: two passes, and guess only if you can cross one out.',
  summary: 'First class. Read the score report together, learn the guessing rule and a two-pass pacing plan, then work on the Quant skills with the most blanks (algebra first), a timed mini-section, and analogies.',
  slides: [
    { id: 'welcome', type: 'title', min: 2,
      title: 'Where your points are hiding',
      sub: 'SSAT session 1 · Today: read your score report like a coach, the guessing rule, a pacing plan, and algebra word problems.',
      notes: `Intro, then show her the controls: tap an answer, then <b>Submit</b>. The pen button lets her write anywhere on the slide; you'll see it as she writes, and she'll see yours.
<ul><li>Ask her to draw a quick check mark or smiley so you both see the pen works.</li><li>Tell her what today is for: we're not going to learn everything, we're going to find the points that are easiest to get back.</li></ul>` },

    { id: 'feel', type: 'poll', min: 2, multi: true,
      title: 'Quick check-in',
      stem: 'Think back to the two math sections. Which of these happened? Pick all that are true.',
      ch: ['I ran out of time', 'I skipped questions I didn\'t know how to start', 'I made careless mistakes', 'Some topics I just hadn\'t learned yet', 'Honestly, it felt fine'],
      notes: `Compare her picks with the Quant blanks on her report (slide 5 shows them: skipped vs. never reached). If she left a lot blank but doesn't pick "ran out of time" or "skipped", ask: "You left a lot blank. What was going on in your head on those?"` },

    { id: 'goals', type: 'text', min: 2,
      title: 'Your goal',
      stem: 'Which schools are you applying to, and when is your next SSAT?',
      placeholder: 'Schools, and the test date if you know it…',
      notes: `You see her typing live. Use the date to set the plan: how many sessions until the test. If she doesn't know, note it and ask a parent after class. Ask which section she <i>feels</i> is weakest; compare with the report on the next slide.` },

    { id: 'scores', type: 'scores', min: 4,
      title: 'Your scores, side by side',
      notes: `Lead with the strengths first (her highest percentiles), then the section with the most room to grow; the line at the bottom of the slide names it.
<ul><li>Point out the score range ("if taken multiple times"): these move a little test to test.</li><li>Draw a circle around the Quant card with the pen.</li><li>Ask: "Which one would you guess is easiest to raise?" Then go to the next slide for why it's Quant.</li></ul>` },

    { id: 'quant', type: 'breakdown', section: 'quant', min: 4,
      title: 'Quant: the real story',
      notes: `This is the key slide of the day. Look at the big number on the left: if she was right on most of the questions she answered, make her say it out loud. Then the score is held back mostly by blanks, not by the math.
<ul><li>Every blank is 0 points. Every right answer is +1. A wrong answer only costs ¼.</li><li>Look at the "skipped" column: algebra and geometry had the most.</li><li>Ask: "If I gave you the ones you skipped right now, with no clock, how many could you do?"</li></ul>` },

    { id: 'scoring', type: 'content', min: 2,
      title: 'How the SSAT scores you',
      html: `<div class="lv-cols3">
        <div class="lv-card good"><b class="lv-big">+1</b><span>for a right answer</span></div>
        <div class="lv-card bad"><b class="lv-big">−¼</b><span>for a wrong answer</span></div>
        <div class="lv-card"><b class="lv-big">0</b><span>for a blank</span></div></div>
        <p class="lv-p">So a wrong answer costs a little, and a blank earns nothing. Is guessing worth it? Let's do the math on the next two slides.</p>`,
      notes: `Keep it quick. The point: a wrong answer only costs a quarter of what a right answer earns. Let her predict before the next slide: "Should you ever guess?"` },

    { id: 'guess0', type: 'mc', min: 2, section: Q, category: NUM, topic: 'Guessing strategy',
      title: 'Is a blind guess worth it?',
      stem: 'You have no idea, so you guess randomly among all 5 choices. On average, what does that guess do to your raw score?',
      ch: ['Adds ¼ point', 'Adds ⅕ point', 'Nothing: it averages out to 0', 'Loses ⅕ point', 'Loses ¼ point'], a: 2,
      why: 'You have a 1 in 5 chance of +1 (worth ⅕ on average) and a 4 in 5 chance of −¼ (worth −⅕ on average). They cancel: a totally blind guess is worth 0 on average. It isn\'t harmful, but it isn\'t helpful either.',
      notes: `Let her submit, then hit <b>Reveal</b>. If she picked "Loses ¼", that's the common belief: she's only thinking about the wrong case. Write ⅕ × 1 and ⅘ × ¼ on the slide with the pen.` },

    { id: 'guess1', type: 'mc', min: 2, section: Q, category: NUM, topic: 'Guessing strategy',
      title: 'Now cross one out',
      stem: 'This time you can cross out ONE choice for sure, and you guess among the other 4. On average, that guess is worth:',
      ch: ['−¼ point', '0 points', `+${F(1, 16)} point`, '+¼ point', '+½ point'], a: 2,
      why: `With 4 left: a 1 in 4 chance of +1 (worth ¼) and a 3 in 4 chance of −¼ (worth −${F(3, 16)}). ¼ − ${F(3, 16)} = +${F(1, 16)}. Cross out two and a guess is worth +${F(1, 6)}; cross out three and it's worth +${F(3, 8)}. Every choice you eliminate makes guessing better.`,
      notes: `The punch line: as soon as she can eliminate even one choice, guessing is worth points. Over 13 skipped questions that adds up. Fill in the little table on the next slide together.` },

    { id: 'rule', type: 'content', min: 3,
      title: 'The rule, and a pacing plan',
      html: `<div class="lv-cols">
        <div class="lv-card tall"><h3>The guessing rule</h3>
          <p class="lv-rule">Can you cross out <u>even one</u> choice? <b>Guess.</b><br>Can't cross out any? <b>Leave it blank.</b></p>
          <table class="lv-table"><tr><th>Crossed out</th><th>A guess is worth</th></tr><tr><td>0</td><td>0</td></tr><tr><td>1</td><td>+${F(1, 16)}</td></tr><tr><td>2</td><td>+${F(1, 6)}</td></tr><tr><td>3</td><td>+${F(3, 8)}</td></tr></table></div>
        <div class="lv-card tall"><h3>Two passes per math section</h3>
          <p>25 questions, 30 minutes: about <b>72 seconds</b> each.</p>
          <ol><li><b>Pass 1 (about 20 min):</b> every question you can do in under a minute. Stuck at 60 seconds? Circle it in the booklet, move on.</li>
          <li><b>Pass 2:</b> back to the circled ones. Solve, or cross out what you can and guess.</li>
          <li><b>Never leave a question unread.</b> The last few are worth the same as the first few.</li></ol></div></div>`,
      notes: `If her report shows questions "not reached", she spent too long somewhere. Make her repeat the rule back in her own words. Tell her you'll check it on the exit ticket. On the real test the questions get harder toward the end of a section, but the hard ones still often have a choice you can rule out.` },

    { id: 'elim1', type: 'mc', min: 2, section: Q, category: NUM, topic: 'Estimation',
      title: 'Eliminate without solving',
      stem: 'What is 38% of 512?',
      ch: ['19.456', '94.6', '194.56', '412.4', '1,945.6'], a: 2,
      why: '38% is a bit under 40%, and 40% of 500 is 200. Only 194.56 is close. You never had to multiply: the choices are far apart, so an estimate is enough.',
      notes: `Have her turn on <b>Cross out</b> in her tool bar and cross out the impossible choices first; you'll see which ones she eliminates. Challenge: answer in under 20 seconds without multiplying. If she starts long multiplication on the scratch area, stop her and ask "about how much is 40% of 500?"` },

    { id: 'elim2', type: 'mc', min: 2, section: Q, category: NUM, topic: 'Percents',
      title: 'Cross out what can\'t be true',
      stem: 'A jacket costs $84 after a 30% discount. What was the original price?',
      ch: ['$25.20', '$58.80', '$109.20', '$114.00', '$120.00'], a: 4,
      why: 'The original price has to be MORE than $84, so the first two are out right away. $84 is 70% of the original: 0.7 × P = 84, so P = 120. $109.20 is the trap: it adds 30% of $84, but the 30% was taken off the original price, not the sale price.',
      notes: `Ask her first: "Which choices are impossible?" (the two under $84). She can cross them out with <b>Cross out</b>, and you'll see it on your side. Then she's guessing among 3 at worst. Then solve: 84 is 70% of the original. The $109.20 trap is very common; point at it with the pen.` },

    { id: 'algebra', type: 'content', min: 3,
      title: 'Algebra: translate, don\'t panic',
      html: `<div class="lv-cols"><div><table class="lv-table big"><tr><th>Words</th><th>Math</th></tr>
        <tr><td>is, equals, will be</td><td>=</td></tr><tr><td>of</td><td>×</td></tr><tr><td>more than, increased by</td><td>+</td></tr>
        <tr><td>5 <i>less than</i> x</td><td>x − 5 <small>(order flips!)</small></td></tr><tr><td>per, for each</td><td>÷ or a rate</td></tr><tr><td>a number, what number</td><td>x</td></tr></table></div>
        <div class="lv-card tall"><h3>Three moves that rescue most algebra questions</h3><ol>
        <li><b>Translate</b> one phrase at a time.</li>
        <li><b>Plug in the answer choices</b> when setting up feels hard: start with the middle one.</li>
        <li><b>Pick a number</b> when the question says "any number" or "must be".</li></ol>
        <p class="mut">And always reread: <b>what did they actually ask for?</b></p></div></div>`,
      notes: `Algebra is the biggest Quant topic on the test, so blanks there cost the most. The goal is that she never leaves an algebra question blank again: even if she can't set it up, she can plug in the choices.` },

    { id: 'board-alg', type: 'board', min: 3,
      title: 'Let\'s set one up together',
      prompt: 'Five less than twice a number is 17. What is the number?',
      notes: `Do this one together on the whiteboard. Have her write it, not you: 2x − 5 = 17, so 2x = 22, x = 11. Then show plugging in: if the choices were 6, 9, 11, 12, 14, try 11: 2(11) − 5 = 17. ✔<br>Use <b>Clear all</b> when you're done if you want a clean board.` },

    { id: 'alg1', type: 'mc', min: 2, section: Q, category: ALG, topic: 'Word problems',
      title: 'Translate it',
      stem: 'Seven more than three times a number is 4 less than five times the number. What is the number?',
      ch: ['1.5', '3', '5.5', '11', '22'], a: 2,
      why: '3x + 7 = 5x − 4. Subtract 3x: 7 = 2x − 4. Add 4: 11 = 2x, so x = 5.5. Choice 11 stops one step early (that\'s 2x). Plug-in check: 3(5.5) + 7 = 23.5 and 5(5.5) − 4 = 23.5. ✔',
      notes: `Watch her scratch work. If she writes 7 − 3x or 4 − 5x, the "less than" order flip is the issue: go back to the table. If she lands on 11, ask "what does 11 equal?"` },

    { id: 'alg2', type: 'mc', min: 2, section: Q, category: ALG, topic: 'Word problems',
      title: 'Ages: plug in the choices',
      stem: 'Ana is 3 times as old as her brother. In 6 years, she will be twice as old as he will be then. How old is Ana now?',
      ch: ['6', '12', '18', '24', '30'], a: 2,
      why: 'Plug in the middle choice, 18: her brother is 6. In 6 years they are 24 and 12, and 24 is twice 12. ✔ With algebra: a = 3b and a + 6 = 2(b + 6), so 3b + 6 = 2b + 12, b = 6, a = 18. 6 is the brother\'s age, the trap.',
      notes: `Great question for <b>plugging in</b>. If she starts writing equations and gets stuck, say "try 18". Point out how fast that is. Then show the algebra only if she wants it.` },

    { id: 'alg3', type: 'mc', min: 2, section: Q, category: ALG, topic: 'Number properties',
      title: 'Pick a number',
      stem: 'If n is an odd integer, which of the following must be even?',
      ch: ['n + 2', '3n', 'n²', '2n + 1', 'n² + n'], a: 4,
      why: 'Try n = 3: 3 + 2 = 5, 3 × 3 = 9, 3² = 9, 2(3) + 1 = 7, and 3² + 3 = 12. Only n² + n is even. (It\'s n(n + 1), an odd number times the even number after it.)',
      notes: `If she freezes on "must be", tell her: "pick n = 3 and test every choice." That's the whole trick. If two choices had worked for 3, she'd try a second number like 5.` },

    { id: 'alg4', type: 'mc', min: 2, section: Q, category: ALG, topic: 'Functions & tables',
      title: 'Check two points',
      ctx: `<table class="lv-table xy"><tr><th>x</th><td>1</td><td>2</td><td>3</td><td>4</td></tr><tr><th>y</th><td>5</td><td>8</td><td>11</td><td>14</td></tr></table>`,
      stem: 'Which equation fits every pair in the table?',
      ch: ['y = x + 4', 'y = 3x + 2', 'y = 2x + 3', 'y = 5x', 'y = 4x + 1'], a: 1,
      why: 'Every choice gives y = 5 when x = 1, so one point isn\'t enough. Try x = 2: only y = 3x + 2 gives 8. Also, y goes up by 3 each time x goes up by 1, so the x-coefficient must be 3.',
      notes: `The trap is designed: every choice works for the first column. If she picks anything but 3x + 2, ask her to test x = 2. Lesson: <b>always check a second point</b>.` },

    { id: 'alg5', type: 'mc', min: 2, section: Q, category: ALG, topic: 'Equations',
      title: 'What did they ask for?',
      stem: 'If 3(x − 2) = 2x + 5, what is the value of x − 2?',
      ch: ['3', '7', '9', '11', '13'], a: 2,
      why: '3x − 6 = 2x + 5, so x = 11. But the question asks for x − 2, which is 9. Choice 11 is the most common wrong answer on questions like this: circle what they actually ask for.',
      notes: `If she picks 11, don't say anything; hit Reveal and let her find it. Then make it a habit: underline the thing they ask for before solving.` },

    { id: 'geo', type: 'content', min: 2, opt: true,
      title: 'Geometry facts worth memorizing',
      html: `<div class="lv-cols"><div class="lv-card tall"><h3>Angles</h3><ul>
          <li>Triangle: angles add to <b>180°</b></li><li>Straight line: <b>180°</b> · around a point: <b>360°</b></li>
          <li>Any polygon with n sides: <b>(n − 2) × 180°</b></li><li>Isosceles: two equal sides → two equal angles</li></ul>
          <h3>Right triangles</h3><ul><li>a² + b² = c²</li><li>Common sets: <b>3-4-5</b>, <b>5-12-13</b>, <b>8-15-17</b> (and multiples like 6-8-10)</li></ul></div>
        <div class="lv-card tall"><h3>Area and volume</h3><ul>
          <li>Rectangle: length × width · Triangle: ½ × base × height</li>
          <li>Circle: area <b>πr²</b>, circumference <b>2πr</b></li><li>Box: length × width × height</li>
          <li>Scale every length by k → area × k², volume × k³</li></ul></div></div>`,
      notes: `<b>Optional block (this slide through the marbles question).</b> If you're behind, skip to the timed set and assign these as homework. Check her geometry and data rows on slide 5 to decide.` },

    { id: 'geo1', type: 'mc', min: 1.5, opt: true, section: Q, category: GEO, topic: 'Area & perimeter',
      title: 'Geometry',
      stem: 'A rectangle\'s length is doubled and its width is tripled. Its area is multiplied by:',
      ch: ['2', '3', '5', '6', '9'], a: 3,
      why: 'New area = (2L)(3W) = 6LW. Or pick numbers: a 1 by 1 square becomes 2 by 3, area 1 → 6. 5 is the trap: you add the changes instead of multiplying.',
      notes: `If she's unsure, "pick numbers" again: a 1 × 1 rectangle.` },

    { id: 'geo2', type: 'mc', min: 2, opt: true, section: Q, category: GEO, topic: 'Right triangles',
      title: 'Geometry',
      stem: 'A right triangle has one leg of length 5 and a hypotenuse of length 13. What is its area?',
      ch: ['30', '32.5', '60', '65', '78'], a: 0,
      why: '5-12-13 is a common right triangle, so the other leg is 12. Area = ½ × 5 × 12 = 30. 60 forgets the ½; 32.5 uses the hypotenuse as a height, which it isn\'t.',
      notes: `Check whether she knows 5-12-13 on sight. If she uses 5 and 13 as base and height, draw the triangle and show the hypotenuse isn't a height.` },

    { id: 'geo3', type: 'mc', min: 1.5, opt: true, section: Q, category: GEO, topic: 'Angles',
      title: 'Geometry',
      stem: 'What is the sum of the interior angles of a hexagon?',
      ch: ['360°', '540°', '720°', '900°', '1,080°'], a: 2,
      why: 'A hexagon has 6 sides: (6 − 2) × 180° = 720°. You can see it by splitting the hexagon into 4 triangles from one corner.',
      notes: `If she doesn't know the formula, have her draw a hexagon on the slide and split it into triangles from one corner.` },

    { id: 'dat1', type: 'mc', min: 2, opt: true, section: Q, category: DAT, topic: 'Mean, median, mode',
      title: 'Data',
      stem: 'The mean of five numbers is 12. When one number is removed, the mean of the other four is 10. What number was removed?',
      ch: ['2', '10', '12', '20', '22'], a: 3,
      why: 'Work with totals, not averages. Five numbers averaging 12 total 60. Four averaging 10 total 40. The removed number is 60 − 40 = 20.',
      notes: `Key habit: <b>mean → total</b> (mean × count). 2 is the trap (12 − 10).` },

    { id: 'dat2', type: 'mc', min: 1.5, opt: true, section: Q, category: DAT, topic: 'Probability',
      title: 'Data',
      stem: 'A bag has 4 red, 5 blue, and 3 green marbles. If one marble is picked at random, what is the probability that it is NOT blue?',
      ch: [F(5, 12), F(7, 12), F(1, 3), F(1, 4), F(5, 7)], a: 1,
      why: `There are 12 marbles and 7 of them are not blue (4 red + 3 green), so the probability is ${F(7, 12)}. ${F(5, 7)} compares blue to not-blue, which is a ratio, not a probability.`,
      notes: `If she picks 5/12, she found P(blue); point at the word NOT.` },

    { id: 'timed', type: 'set', min: 9, minutes: 7,
      title: 'Timed mini-section: 6 questions, 7 minutes',
      notes: `Start the timer from the controls (it's set to 7:00). Tell her: use two passes, and use the guessing rule. She can mark a question "skip" to leave it blank on purpose.
<ul><li>You'll see which question she's on and every pick as she makes it, with how long she spent on each.</li><li>Question 6 is meant to be hard: see whether she skips it, guesses after eliminating, or burns two minutes on it.</li><li>After she submits, hit <b>Reveal</b>, then go over the pace first, then the misses.</li></ul>`,
      qs: [
        { stem: `What is ${F(2, 3)} of ${F(3, 4)} of 48?`, ch: ['12', '18', '24', '32', '36'], a: 2, section: Q, category: NUM, topic: 'Fractions',
          why: `${F(2, 3)} × ${F(3, 4)} = ½, and half of 48 is 24.` },
        { stem: 'If 2x + y = 11 and y = x − 1, what is the value of x?', ch: ['3', '4', '5', '6', '7'], a: 1, section: Q, category: ALG, topic: 'Equations',
          why: 'Replace y with x − 1: 2x + x − 1 = 11, so 3x = 12 and x = 4. (Then y = 3, and 2(4) + 3 = 11. ✔)' },
        { stem: 'Two angles of a triangle measure 47° and 68°. What is the measure of the third angle?', ch: ['55°', '65°', '75°', '115°', '133°'], a: 1, section: Q, category: GEO, topic: 'Angles',
          why: '180° − 47° − 68° = 65°. 115° is the sum of the two given angles.' },
        { stem: 'What is the median of 14, 9, 21, 9, 30, 17, 12?', ch: ['9', '12', '14', '16', '17'], a: 2, section: Q, category: DAT, topic: 'Mean, median, mode',
          why: 'In order: 9, 9, 12, 14, 17, 21, 30. The middle (4th) number is 14. 16 is the mean, and 9 is the mode.' },
        { stem: 'A phone plan costs $15 a month plus $0.10 for each text. Last month\'s bill was $23.40. How many texts were sent?', ch: ['34', '84', '140', '234', '840'], a: 1, section: Q, category: ALG, topic: 'Word problems',
          why: '$23.40 − $15 = $8.40 for texts, and $8.40 ÷ $0.10 = 84. 234 forgets to subtract the $15.' },
        { stem: `If ${F('x', 'y')} = ${F(3, 4)} and ${F('y', 'z')} = ${F(2, 5)}, what is ${F('x', 'z')}?`, ch: [F(3, 10), F(5, 9), F(8, 15), F(15, 8), F(10, 3)], a: 0, section: Q, category: ALG, topic: 'Ratios',
          why: `${F('x', 'y')} × ${F('y', 'z')} = ${F('x', 'z')}, and the y's cancel: ${F(3, 4)} × ${F(2, 5)} = ${F(6, 20)} = ${F(3, 10)}. Elimination works too: both given fractions are less than 1, so their product is too, which rules out the last two choices.` }
      ] },

    { id: 'ana', type: 'content', min: 2,
      title: 'Verbal: analogies with a bridge sentence',
      html: `<div class="lv-cols"><div class="lv-card tall"><h3>The method</h3><ol>
          <li>Make a short, specific sentence linking the first pair: <i>"A hammer is the tool a carpenter uses."</i></li>
          <li>Plug every choice into the same sentence.</li><li>Two still fit? Make the sentence more specific.</li></ol></div>
        <div class="lv-card tall"><h3>Common bridges</h3><ul><li><b>Degree:</b> warm : hot</li><li><b>Tool : user</b> or <b>tool : job</b></li>
          <li><b>Part : whole</b> · <b>Type : category</b></li><li><b>Opposites</b> · <b>synonyms</b></li><li><b>Cause : effect</b></li></ul></div></div>`,
      notes: `Analogies are usually where wrong answers pile up in Verbal (check her Verbal topics on the report). Keep the pace up: about 30 seconds each on the test.` },

    { id: 'ana1', type: 'mc', min: 2, section: V, category: ANA, topic: 'Degree',
      title: 'Analogy', ctx: `<p class="lv-an">${W('Drizzle')} is to ${W('downpour')} as</p>`, stem: an,
      ch: ['breeze is to gale', 'rain is to cloud', 'snow is to winter', 'wet is to dry', 'thunder is to lightning'], a: 0,
      why: 'Bridge: "a downpour is a much stronger drizzle." A gale is a much stronger breeze. ✔ The others are weather words with different relationships.',
      notes: `Ask her to say her bridge sentence out loud before she submits.` },

    { id: 'ana2', type: 'mc', min: 2, section: V, category: ANA, topic: 'Tool & user',
      title: 'Analogy', ctx: `<p class="lv-an">${W('Scalpel')} is to ${W('surgeon')} as</p>`, stem: an,
      ch: ['brush is to painting', 'gavel is to judge', 'hospital is to doctor', 'pencil is to paper', 'stage is to actor'], a: 1,
      why: 'Bridge: "a scalpel is a tool a surgeon uses." A gavel is a tool a judge uses. ✔ Brush is to PAINTING is the trap: a painting is what you make, not who uses the brush. Hospital and stage are places, not tools.',
      notes: `"brush : painting" is the trap: tool : product instead of tool : user.` },

    { id: 'ana3', type: 'mc', min: 2, section: V, category: ANA, topic: 'Degree',
      title: 'Analogy', ctx: `<p class="lv-an">${W('Famished')} is to ${W('hungry')} as</p>`, stem: an,
      ch: ['happy is to glad', 'angry is to calm', 'thirsty is to water', 'exhausted is to tired', 'sleepy is to bed'], a: 3,
      why: 'Bridge: "famished means extremely hungry." Exhausted means extremely tired. ✔ Happy and glad are just synonyms: same meaning, no change in degree.',
      notes: `If she picks "happy : glad", the bridge wasn't specific enough. Push her to say "extremely".` },

    { id: 'exit', type: 'text', min: 2,
      title: 'Exit ticket',
      stem: 'In your own words: when should you guess on the SSAT, and when should you leave a question blank?',
      placeholder: 'Type your answer…',
      notes: `Looking for: guess if she can cross out at least one choice; blank if she can't; and get to every question. If it's vague, have her fix it.` },

    { id: 'conf', type: 'poll', min: 1,
      title: 'How do you feel?',
      stem: 'How confident do you feel about the math sections now?',
      ch: ['1 · Not at all', '2', '3 · Okay', '4', '5 · Very'],
      notes: `Record it; ask the same question at the end of the next few sessions.` },

    { id: 'hw', type: 'content', min: 2,
      title: 'Before next time',
      html: `<div class="lv-cols"><div class="lv-card tall"><h3>Practice (about 45 minutes total)</h3><ol>
          <li><a href="/SSAT_QUANT/" target="_blank" rel="noopener">Quantitative drills</a>: the <b>Algebra</b> and <b>Geometry</b> tabs. Use plug-in and pick-a-number.</li>
          <li><a href="/SSAT_VERBAL/" target="_blank" rel="noopener">Verbal drills</a>: the <b>Analogies</b> tab. Say a bridge sentence for each one.</li>
          <li>The <b>Timed set</b> tab in Quant, using two passes and the guessing rule.</li></ol></div>
        <div class="lv-card tall"><h3>Remember</h3><p class="lv-rule">Cross out one → <b>guess</b>.<br>Can't cross out any → <b>blank</b>.<br>Read <b>every</b> question.</p>
          <p class="mut">Stay signed in: your answers on the drills show up on your progress page, so we can see what to work on next.</p></div></div>`,
      notes: `End the class from the controls when you're done (it saves her answers to her progress page). Check her drills before next session on her progress page.` }
  ]
};

window.LESSONS = Object.assign(window.LESSONS || {}, { [ssat1.id]: ssat1 });
})();
