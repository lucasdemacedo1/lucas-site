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
//   mc       { title, ctx?, stem, ch: [5 choices], a: index of the answer, why, section, category, topic, pass? }
//            pass: a reading passage, shown beside the question above the scratch area
//   poll     { title, stem, ch, multi? }           no right answer; the tutor sees what she picks
//   text     { title, stem, placeholder? }          she types, the tutor sees it as she types
//   scores   { title }                              her three section scores from the score report
//   breakdown{ title, section: 'quant'|'verbal'|'reading' }   one section by topic, with accuracy on the ones she answered
//   set      { title, minutes, qs: [mc questions] } a timed mini-section; she can skip, the tutor sees each pick live
//   board    { title, prompt? }                     a blank whiteboard (both can draw)
//   review   { count: 5, title?, minutes? }         spaced review: questions from topics she missed recently (not the ones she
//            missed), picked when the class opens; she answers them as a set. Rules in /prep/review.js
// Every slide has a drawing layer on top, so the tutor can circle things on her screen and see her scratch work.
// Each class after the first starts with a review block: the previous class's main topics, with new questions on the same skills.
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

// ---------- SSAT 2 ----------
// Every class after the first opens with a short review of the last class's main topics: new questions on the same skills
// (never the same questions), so she has to recall the method, not the answer. Then it picks up where the last class stopped.
const from1 = (id, extra = {}) => ({ ...ssat1.slides.find(s => s.id === id), ...extra });
const ssat2 = {
  id: 'ssat-2',
  exam: 'SSAT',
  title: 'SSAT 2 · Review, then finish the math and start reading',
  homework: [
    { kind: 'drill', path: '/SSAT_QUANT/', tab: 'Fractions & percents' }, { kind: 'drill', path: '/SSAT_QUANT/', tab: 'Data & word problems' },
    { kind: 'drill', path: '/SSAT_VERBAL/', tab: 'Synonyms: roots' }, { kind: 'drill', path: '/SSAT_READ/', tab: 'Main idea' }
  ],
  homeworkNote: 'Synonyms: split each word into its root before looking at the choices. Reading: write a few words on what each paragraph is about.',
  summary: 'Planned for Friday, December 18. Opens with a review of SSAT 1 (the guessing rule, two passes, crossing out, and plug-in / pick-a-number), picks up at question 18 where SSAT 1 stopped, finishes the geometry, data and timed set, then adds fractions and percents, synonyms with roots, and a first reading passage.',
  slides: [
    { id: 'welcome2', type: 'title', min: 1,
      title: 'Picking up where we left off',
      sub: 'SSAT session 2 · First, a quick review of last time. Then we finish the math from session 1 and start synonyms and reading.',
      notes: `Before class, open her progress page and look at the homework from SSAT 1 (Algebra, Geometry, Analogies, Timed set). Ask how it went while she settles in.` },

    // review of SSAT 1: new questions, same skills
    { id: 'r-rule', type: 'text', min: 1.5,
      title: 'Review: from memory',
      stem: 'Without looking back: when should you guess on the SSAT, and when should you leave a question blank?',
      placeholder: 'Type the rule in your own words…',
      notes: `<b>Review block (about 8 minutes): SSAT 1's main topics with new questions.</b> Compare with her exit ticket from last class (open SSAT 1 under Past classes on the setup screen). Looking for: cross out at least one → guess; can't cross out any → blank.` },
    { id: 'r-guess', type: 'mc', min: 1, section: Q, category: NUM, topic: 'Guessing strategy',
      title: 'Review: the guessing rule',
      stem: 'On a hard question, you can cross out two of the five choices but can\'t narrow it down further. What should you do?',
      ch: ['Leave it blank, because a wrong answer costs ¼ point', 'Guess randomly among all five choices', 'Keep working on it until you solve it, however long it takes', 'Guess among the three that are left', 'Come back only if there\'s time at the very end; otherwise leave it blank'], a: 3,
      why: `With three left, a guess is worth +${F(1, 6)} point on average, so guess. Guessing among all five throws away the work you did crossing out two.`,
      notes: `Should be quick. If she picks "leave it blank", go back to the table on the rule slide from SSAT 1.` },
    { id: 'r-pace', type: 'mc', min: 1, section: Q, category: NUM, topic: 'Pacing',
      title: 'Review: two passes',
      stem: 'You\'re on question 9 of a math section. You\'ve spent about 70 seconds and still can\'t see how to start. Using the two-pass plan, what do you do?',
      ch: ['Keep going: you\'ve already put in 70 seconds', 'Leave it blank and never come back to it', 'Circle it, cross out what you can, and move on; come back in pass 2', 'Skip the next few questions too, since they\'ll be harder', 'Go back and recheck questions 1 to 8'], a: 2,
      why: 'Past a minute, move on. Circle it so you can find it in pass 2, and cross out anything impossible now so a guess later is worth points. Every later question is worth the same as this one.',
      notes: `Ask: "How many seconds per question on SSAT math?" (about 72). If her timed-set homework shows questions she never reached, spend an extra minute here.` },
    { id: 'r-elim', type: 'mc', min: 1.5, section: Q, category: NUM, topic: 'Estimation',
      title: 'Review: estimate, then cross out',
      stem: 'What is 52% of 798?',
      ch: ['41.496', '149.6', '414.96', '520.0', '4,149.6'], a: 2,
      why: '52% is just over half, and half of 800 is 400, so the answer is a little over 400. Only 414.96 is close. No multiplying needed.',
      notes: `Same skill as "38% of 512" last time. Give her 15 seconds and have her use <b>Cross out</b> on the impossible ones first.` },
    { id: 'r-plug', type: 'mc', min: 1.5, section: Q, category: ALG, topic: 'Word problems',
      title: 'Review: translate or plug in',
      stem: 'Four less than three times a number is 20. What is the number?',
      ch: ['5', '6', '8', '16', '24'], a: 2,
      why: '3x − 4 = 20, so 3x = 24 and x = 8. Or plug in the middle choice: 3(8) − 4 = 20. ✔ 24 is the trap: that\'s 3x, not x.',
      notes: `Same idea as the board problem last time. If she picks 24, ask "what does 24 equal?", which also sets up question 18 (what did they ask for?).` },
    { id: 'r-pick', type: 'mc', min: 1.5, section: Q, category: ALG, topic: 'Number properties',
      title: 'Review: pick a number',
      stem: 'If k is an even integer, which of the following must be odd?',
      ch: ['k + 2', '3k', 'k²', 'k + 1', '2k'], a: 3,
      why: 'Try k = 2: 2 + 2 = 4, 3(2) = 6, 2² = 4, 2 + 1 = 3, and 2(2) = 4. Only k + 1 is odd. An even number plus 1 is always odd.',
      notes: `Last time she tested n = 3 on "must be even". This flips it. The method is the same: pick k = 2 and test every choice.` },

    // picks up at question 18 of SSAT 1, where the first class stopped
    from1('alg5', { title: 'Picking up: what did they ask for?', notes: `<b>This is where SSAT 1 stopped (its slide 18).</b> If she picks 11, don't say anything; hit Reveal and let her find it. Then make it a habit: underline the thing they ask for before solving.` }),
    from1('geo', { opt: false, notes: `Geometry and data are the part of SSAT 1 we didn't get to. Check her Geometry homework on the progress page first; if she got most of it right, move faster through the next three.` }),
    from1('geo1', { opt: false }), from1('geo2', { opt: false }), from1('geo3', { opt: false }), from1('dat1', { opt: false }), from1('dat2', { opt: false }),

    { id: 'frac', type: 'content', min: 2, opt: true,
      title: 'Fractions and percents without a calculator',
      html: `<div class="lv-cols"><div class="lv-card tall"><h3>Percents</h3><ul>
          <li><b>10%</b> = move the decimal one place. Build from there: 35% = 10% + 10% + 10% + 5%.</li>
          <li><b>Percent change</b> = change ÷ <u>original</u></li>
          <li>Up 20%, then down 20%: × 1.2 × 0.8 = × 0.96, so <b>not</b> back to the start</li></ul></div>
        <div class="lv-card tall"><h3>Fractions</h3><ul>
          <li>"<b>of</b>" means multiply: ${F(2, 3)} of 24 = 16</li>
          <li>Dividing by a fraction: <b>flip the second one and multiply</b></li>
          <li>Ratio 3 : 5 means 3 parts and 5 parts, so <b>8 parts</b> in all</li></ul></div></div>`,
      notes: `<b>Optional block (this slide and the next three).</b> Fractions came up in the timed set last class; do this before the timed set if there's time, otherwise assign the Fractions &amp; percents tab.` },
    { id: 'frac1', type: 'mc', min: 2, opt: true, section: Q, category: NUM, topic: 'Percents',
      title: 'Percents',
      stem: 'A shirt\'s price goes up 20%. Later, the new price goes down 20%. Compared with the original price, the final price is',
      ch: ['20% lower', '4% lower', 'the same', '4% higher', '20% higher'], a: 1,
      why: 'Pick $100: up 20% is $120, and 20% of $120 is $24, so it ends at $96. That\'s 4% lower. "The same" is the trap: the second 20% is taken from a bigger number.',
      notes: `If she picks "the same", say "try it with $100".` },
    { id: 'frac2', type: 'mc', min: 2, opt: true, section: Q, category: NUM, topic: 'Fractions',
      title: 'Fractions',
      stem: `What is ${F(3, 5)} ÷ ${F(9, 10)}?`,
      ch: [F(27, 50), F(1, 2), F(2, 3), F(3, 2), F(5, 6)], a: 2,
      why: `Flip the second fraction and multiply: ${F(3, 5)} × ${F(10, 9)} = ${F(30, 45)} = ${F(2, 3)}. ${F(27, 50)} multiplies without flipping, and ${F(3, 2)} divides in the wrong order.`,
      notes: `Elimination check: 3/5 is smaller than 9/10, so the answer has to be less than 1. That rules out 3/2.` },
    { id: 'frac3', type: 'mc', min: 2, opt: true, section: Q, category: NUM, topic: 'Ratios',
      title: 'Ratios',
      stem: 'In a class of 32 students, the ratio of girls to boys is 3 : 5. How many girls are in the class?',
      ch: ['6', '12', '15', '19', '20'], a: 1,
      why: '3 + 5 = 8 parts, so each part is 32 ÷ 8 = 4 students. Girls are 3 parts: 12. 20 is the number of boys.',
      notes: `The key move is "add the parts." If she does 3/5 of 32, show her that 3 : 5 compares girls to boys, not girls to the whole class.` },

    from1('timed'),
    from1('ana'), from1('ana1'), from1('ana2'), from1('ana3'),

    { id: 'roots', type: 'content', min: 2,
      title: 'Synonyms: let the root do the work',
      html: `<div class="lv-cols"><div><table class="lv-table big"><tr><th>Root</th><th>Means</th><th>Example</th></tr>
          <tr><td>bene</td><td>good</td><td>benefit</td></tr><tr><td>mal</td><td>bad</td><td>malfunction</td></tr>
          <tr><td>chron</td><td>time</td><td>chronological</td></tr><tr><td>loqu, locu</td><td>speak</td><td>eloquent</td></tr>
          <tr><td>circum</td><td>around</td><td>circumference</td></tr><tr><td>spect</td><td>look</td><td>inspect</td></tr>
          <tr><td>ject</td><td>throw</td><td>project</td></tr></table></div>
        <div class="lv-card tall"><h3>When you don't know the word</h3><ol>
          <li>Split it: <b>circum + spect</b> = looking around.</li><li>Is it positive or negative? <b>mal</b> words are bad, <b>bene</b> words are good. Cross out the wrong feeling.</li>
          <li>Crossed out one or more? The guessing rule says <b>guess</b>.</li></ol>
          <p class="mut">Synonyms move fast on the SSAT: about 30 seconds each.</p></div></div>`,
      notes: `Verbal is already a strength, so this is about speed and turning near-misses into points. Connect it to the guessing rule: roots let her cross out choices even on words she's never seen.` },
    { id: 'syn', type: 'set', min: 5, minutes: 3,
      title: 'Speed round: 6 synonyms, 3 minutes',
      notes: `Start the timer at 3:00. That's 30 seconds each, real SSAT synonym pace. Watch the times per question in the set table: anything over 40 seconds is a word to add to her list.`,
      qs: [
        { stem: `${W('BENEFACTOR')}`, ch: ['enemy', 'person who gives help or money', 'factory owner', 'beginner', 'judge'], a: 1, section: V, category: 'Synonyms', topic: 'Synonyms: roots',
          why: '"Bene" means good: a benefactor does good for someone, usually by giving money or help.' },
        { stem: `${W('MALADY')}`, ch: ['melody', 'cure', 'illness', 'mistake', 'journey'], a: 2, section: V, category: 'Synonyms', topic: 'Synonyms: roots',
          why: '"Mal" means bad: a malady is an illness. "Melody" only sounds similar, and "cure" is the opposite.' },
        { stem: `${W('LOQUACIOUS')}`, ch: ['quiet', 'wise', 'clumsy', 'talkative', 'local'], a: 3, section: V, category: 'Synonyms', topic: 'Synonyms: roots',
          why: '"Loqu" means speak: a loquacious person talks a lot. "Quiet" is the opposite, and "local" only looks similar.' },
        { stem: `${W('CIRCUMSPECT')}`, ch: ['careless', 'round', 'cautious', 'famous', 'expected'], a: 2, section: V, category: 'Synonyms', topic: 'Synonyms: roots',
          why: '"Circum" (around) + "spect" (look): looking around before acting, so cautious. "Round" grabs only half the root.' },
        { stem: `${W('EJECT')}`, ch: ['throw out', 'insert', 'protest', 'examine', 'delay'], a: 0, section: V, category: 'Synonyms', topic: 'Synonyms: roots',
          why: '"E" (out) + "ject" (throw): throw out. "Insert" is the opposite.' },
        { stem: `${W('CHRONICLE')}`, ch: ['disease', 'clock', 'argument', 'map', 'record of events in order'], a: 4, section: V, category: 'Synonyms', topic: 'Synonyms: roots',
          why: '"Chron" means time: a chronicle records events in the order they happened. "Disease" is the trap, from "chronic illness."' }
      ] },

    { id: 'reading', type: 'content', min: 2,
      title: 'Reading: know the question types',
      html: `<div class="lv-cols"><div class="lv-card tall"><h3>Read like this</h3><ol>
          <li>Read the whole passage once, at a steady pace.</li><li>After each paragraph, jot <b>3 to 5 words</b> on what it's about.</li>
          <li>Then the questions. Go back to the passage for every one.</li></ol></div>
        <div class="lv-card tall"><h3>The questions</h3><ul>
          <li><b>Main idea:</b> covers the whole passage, not one detail</li><li><b>Detail:</b> the answer is in a sentence you can point to</li>
          <li><b>Inference:</b> must be true based on the passage, not just could be</li><li><b>Vocabulary:</b> the meaning in <i>this</i> sentence</li></ul>
          <p class="mut">Wrong answers are usually too extreme, true but off-topic, or never mentioned.</p></div></div>`,
      notes: `Reading was her middle section. The passage on the next three slides is short; the habit we want is going back to the text for every question, not answering from memory.` },
    { id: 'read1', type: 'mc', min: 2, section: 'Reading', category: 'Reading comprehension', topic: 'Main idea',
      title: 'Reading',
      pass: `<p>Every autumn, monarch butterflies in eastern North America begin a journey of thousands of kilometers to the mountain forests of central Mexico. No single butterfly makes the round trip. The monarchs that fly south in the fall hatched only weeks earlier, yet they find the same forests that their great-grandparents left the spring before. Scientists have learned that the butterflies use the position of the sun, adjusted by an internal clock, to hold their course. How they find the exact patch of forest, however, is still a mystery.</p>`,
      stem: 'The passage is mainly about',
      ch: ['how monarch butterflies hatch', 'the monarchs\' long migration and what is still unknown about it', 'why monarchs prefer Mexico to Canada', 'the dangers butterflies face in winter', 'how scientists track butterflies with radio tags'], a: 1,
      why: 'The passage describes the journey, how the butterflies navigate, and the open question at the end. Hatching is one detail, and radio tags and dangers are never mentioned.',
      notes: `Have her jot a few words for the passage before she looks at the choices. If she picks a detail, ask "is that the whole passage or one sentence?"` },
    { id: 'read2', type: 'mc', min: 2, section: 'Reading', category: 'Reading comprehension', topic: 'Details & inference',
      title: 'Reading',
      pass: `<p>Every autumn, monarch butterflies in eastern North America begin a journey of thousands of kilometers to the mountain forests of central Mexico. No single butterfly makes the round trip. The monarchs that fly south in the fall hatched only weeks earlier, yet they find the same forests that their great-grandparents left the spring before. Scientists have learned that the butterflies use the position of the sun, adjusted by an internal clock, to hold their course. How they find the exact patch of forest, however, is still a mystery.</p>`,
      stem: 'It can be inferred from the passage that the butterflies arriving in Mexico each fall',
      ch: ['have never been to those forests before', 'have made the trip at least once before', 'follow older butterflies that know the way', 'fly back north the following week', 'are the same butterflies that left in the spring'], a: 0,
      why: 'They hatched only weeks earlier and no single butterfly makes the round trip, so they can\'t have been there before. "Follow older butterflies" isn\'t in the passage; the sun and an internal clock are.',
      notes: `Ask her to point (with the pen) to the two sentences that prove it: "No single butterfly makes the round trip" and "hatched only weeks earlier."` },
    { id: 'read3', type: 'mc', min: 2, section: 'Reading', category: 'Reading comprehension', topic: 'Vocabulary & tone',
      title: 'Reading',
      pass: `<p>Every autumn, monarch butterflies in eastern North America begin a journey of thousands of kilometers to the mountain forests of central Mexico. No single butterfly makes the round trip. The monarchs that fly south in the fall hatched only weeks earlier, yet they find the same forests that their great-grandparents left the spring before. Scientists have learned that the butterflies use the position of the sun, adjusted by an internal clock, to <u>hold</u> their course. How they find the exact patch of forest, however, is still a mystery.</p>`,
      stem: 'As it is used in the passage, the word "hold" most nearly means',
      ch: ['grip', 'own', 'contain', 'keep', 'delay'], a: 3,
      why: 'To hold a course is to keep going in the same direction. "Grip" is the most common meaning of hold, which is exactly why it\'s the trap.',
      notes: `Same method as words in context: cover the choices, put in her own word ("keep", "stay on"), then match.` },

    { id: 'exit2', type: 'text', min: 2,
      title: 'Exit ticket',
      stem: 'Name one thing you\'ll do differently on the next practice test because of today.',
      placeholder: 'Type your answer…',
      notes: `Anything concrete counts: underline what they ask for, add the ratio parts, split a word into its root, go back to the passage. Next class opens with a review of today's main topics.` },
    from1('conf', { id: 'conf2', notes: `Same question as last class, so you can see if it moved. Compare with her SSAT 1 answer (Past classes on the setup screen).` }),
    { id: 'hw2', type: 'content', min: 2,
      title: 'Before next time',
      html: `<div class="lv-cols"><div class="lv-card tall"><h3>Practice (about 45 minutes total)</h3><ol>
          <li><a href="/SSAT_QUANT/#Fractions%20%26%20percents" target="_blank" rel="noopener">Quantitative</a>: the <b>Fractions &amp; percents</b> and <b>Data &amp; word problems</b> tabs.</li>
          <li><a href="/SSAT_VERBAL/#Synonyms%3A%20roots" target="_blank" rel="noopener">Verbal</a>: the <b>Synonyms: roots</b> tab. Split each word before looking at the choices.</li>
          <li><a href="/SSAT_READ/#Main%20idea" target="_blank" rel="noopener">Reading</a>: the <b>Main idea</b> tab. Jot a few words per paragraph.</li></ol></div>
        <div class="lv-card tall"><h3>Remember</h3><p class="lv-rule">Underline <b>what they ask for</b>.<br>Ratios: <b>add the parts</b>.<br>Unknown word? <b>Use the root</b>, cross out, guess.</p>
          <p class="mut">Your homework is on <a href="/me/" target="_blank" rel="noopener">your page</a> once Lucas assigns it.</p></div></div>`,
      notes: `Assign it on her student page: "Homework from SSAT 2" picks these four tabs. End the class from the controls when you're done.` }
  ]
};

// ---------- SSAT 3 to 7: the rest of the course ----------
// Plan: SSAT 3 algebra, SSAT 4 geometry + data, SSAT 5 reading + full-pace math, SSAT 6 a full practice test,
// SSAT 7 going over the practice test and getting ready for test day. Every class opens with a review of the one before.
const RC = 'Reading comprehension';
const rd = (topic, o) => ({ type: 'mc', section: 'Reading', category: RC, topic, title: 'Reading', ...o });
const q = (section, category, topic, o) => ({ type: 'mc', section, category, topic, ...o });
const an4 = (a1, b1, o) => ({ ...o, stem: `${W(a1)} is to ${W(b1)} as`, section: V, category: ANA });
const confPoll = id => ({ id, type: 'poll', min: 1, title: 'How do you feel?', stem: 'How confident do you feel about the math sections now?', ch: ['1 · Not at all', '2', '3 · Okay', '4', '5 · Very'],
  notes: `Same question every class. Compare with earlier classes (open them under Past classes on the setup screen).` });

// ===== SSAT 3 · Sun Dec 20 =====
const ssat3 = {
  id: 'ssat-3',
  exam: 'SSAT',
  title: 'SSAT 3 · The algebra toolkit',
  homework: [
    { kind: 'drill', path: '/SSAT_QUANT/', tab: 'Number sense' }, { kind: 'drill', path: '/SSAT_VERBAL/', tab: 'Harder analogies' },
    { kind: 'drill', path: '/SSAT_READ/', tab: 'Details & inference' }
  ],
  homeworkNote: 'Algebra you can\'t set up? Plug in the choices or pick a number. Reading: point to the sentence that proves each answer.',
  summary: 'Planned for Sunday, December 20. Opens with a review of SSAT 2, then the algebra the SSAT tests most: equations, inequalities, exponents, made-up symbols, rates and work, and choices with variables. Ends with a 10-minute timed algebra set and an analogies round.',
  slides: [
    { id: 'welcome', type: 'title', min: 1,
      title: 'The algebra toolkit',
      sub: 'SSAT session 3 · Quick review of last time, then the algebra that shows up most, a timed set, and analogies.',
      notes: `Before class, check her SSAT 2 homework on the progress page (Fractions &amp; percents, Data &amp; word problems, Synonyms: roots, Main idea). Algebra is the biggest Quant topic and where blanks cost the most, so today is mostly algebra.` },

    // review of SSAT 2
    { ...q(Q, ALG, 'Equations', { id: 'r-ask', min: 1.5, title: 'Review: what did they ask for?',
      stem: 'If 4(y + 3) = 36, what is the value of y + 3?',
      ch: ['6', '9', '12', '24', '36'], a: 1,
      why: 'Divide both sides by 4: y + 3 = 9. You never need y itself. 6 is y, the trap for anyone who solves before reading the question again.',
      notes: `<b>Review block (about 8 minutes): SSAT 2's main topics with new questions.</b> This one should take 10 seconds. If she solves for y first, ask her to underline what they asked for.` }) },
    { ...q(Q, GEO, 'Angles', { id: 'r-geo', min: 1, title: 'Review: geometry facts',
      stem: 'What is the sum of the interior angles of a pentagon?',
      ch: ['360°', '450°', '540°', '720°', '900°'], a: 2,
      why: '(5 − 2) × 180° = 540°. Or split the pentagon into 3 triangles from one corner.',
      notes: `Same fact as the hexagon question last time.` }) },
    { ...q(Q, DAT, 'Mean, median, mode', { id: 'r-mean', min: 1.5, title: 'Review: mean → total',
      stem: 'Lena\'s average on four tests is 85. What score does she need on the fifth test to raise her average to 87?',
      ch: ['87', '89', '91', '95', '97'], a: 3,
      why: 'Totals: four tests at 85 is 340. Five tests at 87 is 435. She needs 435 − 340 = 95. 89 is the trap (87 + 2): averages don\'t add like that.',
      notes: `The habit from last time: turn every average into a total (mean × count).` }) },
    { ...q(Q, NUM, 'Ratios', { id: 'r-ratio', min: 1.5, title: 'Review: add the parts',
      stem: 'A shelter has only cats and dogs, in a ratio of 2 : 7. There are 63 animals in all. How many more dogs than cats are there?',
      ch: ['14', '21', '35', '45', '49'], a: 2,
      why: '2 + 7 = 9 parts, so each part is 63 ÷ 9 = 7 animals. Cats: 14. Dogs: 49. Difference: 35. 14 and 49 answer a different question.',
      notes: `If she divides 63 by 2 or 7, go back to "add the parts".` }) },
    { ...q(V, 'Synonyms', 'Synonyms: roots', { id: 'r-root', min: 1, title: 'Review: use the root',
      ctx: `<p class="lv-an">${W('MALCONTENT')}</p>`, stem: 'Which word or phrase means most nearly the same?',
      ch: ['close friend', 'careful planner', 'new student', 'musician', 'unhappy person'], a: 4,
      why: '"Mal" means bad: a malcontent is someone who is unhappy or dissatisfied with things. Even without knowing the word, "mal" rules out the friendly choices.',
      notes: `Ask her which root she spotted before she answers.` }) },
    { id: 'r-read', type: 'text', min: 1.5,
      title: 'Review: reading',
      stem: 'What do you do on every reading question before you pick an answer?',
      placeholder: 'Type your answer…',
      notes: `Looking for: go back to the passage and find the sentence that proves it. That's the habit for the next two reading sessions.` },
    { id: 'rv3', type: 'review', count: 5, min: 5,
      notes: `Five questions from topics she has missed lately (drills, homework, the diagnostic, earlier classes), picked when the class opens. The panel on the right says which topics and why. A miss here keeps the topic on her review list.` },

    // new: the algebra toolkit
    { id: 'tools', type: 'content', min: 3,
      title: 'The algebra toolkit',
      html: `<div class="lv-cols"><div class="lv-card tall"><h3>Rules to know cold</h3><ul>
          <li><b>Variables on both sides:</b> move them to one side first</li>
          <li><b>Inequalities:</b> multiply or divide by a negative → <b>flip the sign</b></li>
          <li><b>Exponents:</b> x<sup>a</sup> · x<sup>b</sup> = x<sup>a+b</sup> · (x<sup>a</sup>)<sup>b</sup> = x<sup>ab</sup> · x<sup>0</sup> = 1</li>
          <li><b>Made-up symbols</b> (a ★ b = …): just follow the definition, plugging in carefully</li></ul></div>
        <div class="lv-card tall"><h3>When you can't set it up</h3><ul>
          <li>Numbers in the choices → <b>plug them in</b>, middle one first</li>
          <li>Variables in the choices → <b>pick a number</b> for the variable, get a target, test each choice</li></ul>
          <p class="mut">Either way, there's no algebra question you have to leave blank.</p></div></div>`,
      notes: `Keep it moving: each rule gets a question in the next few slides. The right column is the main message for her: she always has a way in.` },
    { ...q(Q, ALG, 'Equations', { id: 'eq1', min: 2, title: 'Variables on both sides',
      stem: 'If 5x − 7 = 3x + 9, what is the value of 2x + 1?',
      ch: ['8', '9', '16', '17', '33'], a: 3,
      why: 'Move the x\'s: 2x − 7 = 9, so 2x = 16. Then 2x + 1 = 17. You never needed x = 8 (the trap), and 16 is 2x, one step short.',
      notes: `Shortcut worth pointing out: once she has 2x = 16, she's one step from 2x + 1.` }) },
    { ...q(Q, ALG, 'Inequalities', { id: 'ineq', min: 2, title: 'Flip the sign',
      stem: 'Which of the following values of n makes 7 − 2n > 15 true?',
      ch: ['−5', '−4', '0', '4', '5'], a: 0,
      why: '−2n > 8. Dividing by −2 flips the sign: n < −4. Only −5 is less than −4. −4 itself makes both sides equal, which isn\'t "greater than". Check: 7 − 2(−5) = 17 > 15. ✔',
      notes: `If she picks 4 or 5, she forgot to flip. Have her plug her answer back in to see it fail.` }) },
    { ...q(Q, ALG, 'Exponents', { id: 'expo', min: 2, title: 'Exponents',
      stem: 'What is (2³)² ÷ 2⁴?',
      ch: ['1', '2', '4', '8', '16'], a: 2,
      why: '(2³)² = 2⁶. Then 2⁶ ÷ 2⁴ = 2² = 4. Or the long way: 8² = 64, and 64 ÷ 16 = 4.',
      notes: `Either method is fine on the SSAT (no calculator, but the numbers stay small).` }) },
    { ...q(Q, ALG, 'Symbol problems', { id: 'sym', min: 2, title: 'Made-up symbols',
      ctx: `<p class="lv-an">For all numbers a and b, a ◆ b = a² − 2b.</p>`,
      stem: 'What is the value of 3 ◆ (−2)?',
      ch: ['−1', '5', '9', '13', '17'], a: 3,
      why: 'Replace a with 3 and b with −2: 3² − 2(−2) = 9 + 4 = 13. 5 comes from dropping the negative sign (9 − 4).',
      notes: `These look scary and are usually easy points. Have her write the definition with parentheses: (3)² − 2(−2).` }) },

    { id: 'rates', type: 'content', min: 2,
      title: 'Rates and work',
      html: `<div class="lv-cols"><div class="lv-card tall"><h3>Distance</h3><p class="lv-rule">distance = rate × time</p>
          <p>Make a little table: one row per trip, columns for rate, time and distance.</p></div>
        <div class="lv-card tall"><h3>Working together</h3><p class="lv-rule">Add the <u>rates</u>, never the times</p>
          <p>A job in 6 hours is ${F(1, 6)} of the job per hour.</p></div></div>`,
      notes: `The table habit fixes most rate problems. Do the next slide together on the whiteboard.` },
    { id: 'board-rate', type: 'board', min: 4,
      title: 'Let\'s set one up together',
      prompt: 'Train A leaves at 2:00 going 60 miles per hour. Train B leaves the same station at 3:00 on the same track going 80 miles per hour. At what time does Train B catch up?',
      notes: `Have her draw it. By 3:00, Train A is 60 miles ahead. Train B gains 80 − 60 = 20 miles per hour, so it needs 60 ÷ 20 = 3 hours: it catches up at <b>6:00</b>. Check: by 6:00 A has gone 4 × 60 = 240 miles and B 3 × 80 = 240. ✔` },
    { ...q(Q, ALG, 'Rates', { id: 'rate1', min: 2, title: 'Rates',
      stem: 'Maya walks to school at 3 miles per hour and bikes home on the same route at 12 miles per hour. The round trip takes 50 minutes in all. How many miles is it to school?',
      ch: ['1', '1.5', '2', '2.5', '3'], a: 2,
      why: 'Plug in the middle choice, 2 miles: walking takes 2 ÷ 3 = 40 minutes, biking takes 2 ÷ 12 = 10 minutes. 40 + 10 = 50. ✔',
      notes: `The algebra (d/3 + d/12 = 5/6) is slow. Plugging in the middle choice is fast, and it works on the first try here.` }) },
    { ...q(Q, ALG, 'Rates', { id: 'work', min: 2, title: 'Working together',
      stem: 'Pump A can fill a tank in 6 hours. Pump B can fill it in 3 hours. Working together, how long do they take to fill it?',
      ch: ['1.5 hours', '2 hours', '3 hours', '4.5 hours', '9 hours'], a: 1,
      why: `Add the rates: ${F(1, 6)} + ${F(1, 3)} = ${F(1, 2)} of the tank per hour, so 2 hours. Elimination helps too: together they must be faster than B alone (3 hours), which rules out the last three.`,
      notes: `4.5 (averaging the times) is the classic trap. The elimination argument is the one to remember.` }) },
    { ...q(Q, ALG, 'Word problems', { id: 'consec', min: 1.5, title: 'Consecutive numbers',
      stem: 'The sum of three consecutive even integers is 78. What is the largest of the three?',
      ch: ['24', '26', '28', '30', '32'], a: 2,
      why: 'The middle number is the average: 78 ÷ 3 = 26. So they are 24, 26 and 28, and the largest is 28. 26 is the middle, the trap.',
      notes: `Shortcut: for evenly spaced numbers, the middle one is the average.` }) },
    { ...q(Q, ALG, 'Word problems', { id: 'pick', min: 2, title: 'Variables in the choices: pick a number',
      stem: 'Jen has d dollars. She spends $4, then gives half of what is left to her sister. How many dollars does Jen have now?',
      ch: ['d − 6', '2(d − 4)', F('d', 4), `${F('d', 2)} − 4`, F('d − 4', 2)], a: 4,
      why: 'Pick d = 10. She spends 4 and has 6, gives away half and has 3. Now test each choice with d = 10: only (d − 4) ÷ 2 gives 3.',
      notes: `The key move of the day. Walk through it on the slide with the pen if she hesitates: pick a number, find the target, test every choice.` }) },

    { id: 'timed3', type: 'set', min: 12, minutes: 10,
      title: 'Timed set: 8 algebra questions, 10 minutes',
      notes: `Real SSAT pace is about 72 seconds a question. Start the timer (10:00). Two passes, guessing rule. Question 8 is the hard one. After she submits: pace first, then misses.`,
      qs: [
        { stem: `If ${F('3x', 4)} = 18, what is x?`, ch: ['12', '13.5', '24', '54', '72'], a: 2, section: Q, category: ALG, topic: 'Equations',
          why: 'Multiply both sides by 4: 3x = 72. Divide by 3: x = 24.' },
        { stem: 'If x² = 49 and x < 0, what is x³?', ch: ['−343', '−49', '−7', '49', '343'], a: 0, section: Q, category: ALG, topic: 'Exponents',
          why: 'x = −7 (the negative root), and (−7)³ = −343. An odd power of a negative number stays negative.' },
        { stem: 'A shirt costs p dollars. On sale, the price is reduced by 25%. Which expression gives the sale price?', ch: ['p − 25', '0.25p', '0.75p', '1.25p', 'p − 0.25'], a: 2, section: Q, category: ALG, topic: 'Percents',
          why: '25% off leaves 75% of the price: 0.75p. Pick p = 100 to check: the sale price is 75.' },
        { stem: `For all numbers a and b, a ★ b = ${F('a + b', 'a − b')}. What is 9 ★ 3?`, ch: ['1', '2', '3', '4', '6'], a: 1, section: Q, category: ALG, topic: 'Symbol problems',
          why: '(9 + 3) ÷ (9 − 3) = 12 ÷ 6 = 2.' },
        { stem: 'A car travels 150 miles in 2.5 hours. At the same rate, how far does it travel in 4 hours?', ch: ['180 miles', '210 miles', '225 miles', '240 miles', '375 miles'], a: 3, section: Q, category: ALG, topic: 'Rates',
          why: '150 ÷ 2.5 = 60 miles per hour, and 60 × 4 = 240 miles.' },
        { stem: 'Which expression is equal to 4(2x − 3) − 2(x − 5)?', ch: ['6x − 22', '6x − 2', '6x + 2', '10x − 2', '6x − 17'], a: 1, section: Q, category: ALG, topic: 'Expressions',
          why: '8x − 12 − 2x + 10 = 6x − 2. Watch the sign: −2 × −5 = +10.' },
        { stem: 'The average of x, 2x and 6 is 10. What is x?', ch: ['2', '4', '6', '8', '10'], a: 3, section: Q, category: DAT, topic: 'Mean, median, mode',
          why: 'Total = 3 × 10 = 30, so x + 2x + 6 = 30, 3x = 24 and x = 8.' },
        { stem: 'If 2<sup>x + 2</sup> = 32, what is 3<sup>x − 1</sup>?', ch: ['3', '6', '9', '27', '81'], a: 2, section: Q, category: ALG, topic: 'Exponents',
          why: '32 = 2⁵, so x + 2 = 5 and x = 3. Then 3<sup>3 − 1</sup> = 3² = 9.' }
      ] },

    { id: 'ana3', type: 'content', min: 1.5,
      title: 'Analogies: three more bridges',
      html: `<div class="lv-cols3"><div class="lv-card"><h3>Part : whole</h3><p>page : book</p></div><div class="lv-card"><h3>Cause : effect</h3><p>spark : fire</p></div><div class="lv-card"><h3>Type : category</h3><p>robin : bird</p></div></div>
        <p class="lv-rule" style="margin-top:18px">Same method: say a specific bridge sentence, then test every choice with it.</p>`,
      notes: `Quick. Verbal is a strength; this is upkeep.` },
    { id: 'anaset3', type: 'set', min: 3, minutes: 2,
      title: 'Analogy round: 4 in 2 minutes',
      notes: `30 seconds each, real SSAT pace. Ask for her bridge sentence on any she misses.`,
      qs: [
        an4('Petal', 'flower', { ch: ['vase is to table', 'bloom is to garden', 'leaf is to green', 'stem is to root', 'page is to book'], a: 4, topic: 'Part & whole',
          why: 'A petal is part of a flower; a page is part of a book.' }),
        an4('Drought', 'famine', { ch: ['spark is to fire', 'rain is to umbrella', 'winter is to snow', 'sun is to moon', 'flood is to river'], a: 0, topic: 'Cause & effect',
          why: 'A drought can cause a famine; a spark can cause a fire.' }),
        an4('Spaniel', 'dog', { ch: ['robin is to bird', 'cat is to kitten', 'apple is to tree', 'oak is to acorn', 'fish is to water'], a: 0, topic: 'Type & category',
          why: 'A spaniel is a kind of dog; a robin is a kind of bird.' }),
        an4('Timid', 'bold', { ch: ['quiet is to silent', 'swift is to quick', 'tall is to height', 'brave is to hero', 'generous is to stingy'], a: 4, topic: 'Opposites',
          why: 'Timid and bold are opposites; so are generous and stingy. The first two choices are synonyms.' })
      ] },

    { id: 'exit3', type: 'text', min: 2,
      title: 'Exit ticket',
      stem: 'Name two moves that get you into an algebra question you don\'t know how to set up.',
      placeholder: 'Type your answer…',
      notes: `Looking for: plug in the choices (middle first) and pick a number for the variable. Next class opens with a review of today.` },
    confPoll('conf3'),
    { id: 'hw3', type: 'content', min: 2,
      title: 'Before next time',
      html: `<div class="lv-cols"><div class="lv-card tall"><h3>Practice (about 40 minutes)</h3><ol>
          <li><a href="/SSAT_QUANT/#Number%20sense" target="_blank" rel="noopener">Quantitative</a>: the <b>Number sense</b> tab.</li>
          <li><a href="/SSAT_VERBAL/#Harder%20analogies" target="_blank" rel="noopener">Verbal</a>: the <b>Harder analogies</b> tab. Say the bridge.</li>
          <li><a href="/SSAT_READ/#Details%20%26%20inference" target="_blank" rel="noopener">Reading</a>: the <b>Details &amp; inference</b> tab. Point to the proof for each answer.</li></ol></div>
        <div class="lv-card tall"><h3>Remember</h3><p class="lv-rule">Numbers in the choices → <b>plug in</b>.<br>Variables in the choices → <b>pick a number</b>.<br>Negative × or ÷ → <b>flip</b>.</p></div></div>`,
      notes: `Assign it on her student page with "Homework from SSAT 3".` }
  ]
};

// ===== SSAT 4 · Wed Dec 23 =====
const ssat4 = {
  id: 'ssat-4',
  exam: 'SSAT',
  title: 'SSAT 4 · Geometry, data, and a story passage',
  homework: [
    { kind: 'test', path: '/SSAT/diagnostic/' }, { kind: 'drill', path: '/SSAT_VERBAL/', tab: 'Synonyms: vocabulary' },
    { kind: 'drill', path: '/SSAT_READ/', tab: 'Vocabulary & tone' }
  ],
  homeworkNote: 'Over the break: take the diagnostic in one sitting with a timer, around December 26 or 27. Then the two drill tabs on another day.',
  summary: 'Planned for Wednesday, December 23, the last class before the holiday break. Opens with a review of SSAT 3, then the geometry and data the SSAT tests beyond basics: circles, shaded regions, coordinates, volume, scale, charts, counting and probability. A timed mixed set, a short story passage with inference questions, a synonym round, and a plan for the break.',
  slides: [
    { id: 'welcome', type: 'title', min: 1,
      title: 'Geometry, data, and a story',
      sub: 'SSAT session 4 · Review of last time, the rest of the math topics, a timed set, a reading passage, and a plan for the break.',
      notes: `Before class, check her SSAT 3 homework (Number sense, Harder analogies, Details &amp; inference). This is the last class before a six-day break, so leave time for the plan at the end.` },

    // review of SSAT 3
    { ...q(Q, ALG, 'Inequalities', { id: 'r-ineq', min: 1.5, title: 'Review: flip the sign',
      stem: 'If −3x + 4 < 19, which of the following must be true?',
      ch: ['x < −5', 'x > −5', 'x < 5', 'x > 5', 'x > −15'], a: 1,
      why: '−3x < 15. Dividing by −3 flips the sign: x > −5.',
      notes: `<b>Review block (about 8 minutes): SSAT 3's main topics with new questions.</b> If she picks x < −5, she forgot to flip.` }) },
    { ...q(Q, ALG, 'Exponents', { id: 'r-expo', min: 1, title: 'Review: exponents',
      stem: 'What is 5⁰ + 5¹ + 5²?',
      ch: ['15', '25', '30', '31', '125'], a: 3,
      why: '1 + 5 + 25 = 31. Anything to the power 0 is 1, not 0; 30 is the trap.' }) },
    { ...q(Q, ALG, 'Symbol problems', { id: 'r-sym', min: 1, title: 'Review: made-up symbols',
      ctx: `<p class="lv-an">For all numbers a and b, a ▲ b = 2a + b².</p>`,
      stem: 'What is 4 ▲ 3?',
      ch: ['11', '14', '17', '19', '25'], a: 2,
      why: '2(4) + 3² = 8 + 9 = 17.' }) },
    { ...q(Q, ALG, 'Rates', { id: 'r-rate', min: 1.5, title: 'Review: rates',
      stem: 'A cyclist rides 18 miles in 1.5 hours. At that rate, how many minutes does she take to ride 30 miles?',
      ch: ['90', '120', '135', '150', '200'], a: 3,
      why: '18 ÷ 1.5 = 12 miles per hour. 30 miles takes 30 ÷ 12 = 2.5 hours = 150 minutes.',
      notes: `Watch the units: the answer is in minutes.` }) },
    { ...q(Q, ALG, 'Word problems', { id: 'r-pick', min: 2, title: 'Review: pick numbers',
      stem: 'If p pencils cost c cents, how many cents do q pencils cost at the same price?',
      ch: [F('pq', 'c'), F('qc', 'p'), F('p', 'qc'), 'pqc', F('c', 'pq')], a: 1,
      why: 'Pick p = 2, c = 10 (5 cents each), q = 4: four pencils cost 20 cents. Only qc ÷ p gives 20.',
      notes: `If she tries to reason it out abstractly and stalls, prompt "pick numbers".` }) },
    { id: 'rv4', type: 'review', count: 5, min: 5,
      notes: `Five questions from topics she has missed lately (drills, homework, the diagnostic, earlier classes), picked when the class opens. The panel on the right says which topics and why. A miss here keeps the topic on her review list.` },

    { id: 'geo4', type: 'content', min: 3,
      title: 'Geometry beyond the basics',
      html: `<div class="lv-cols"><div class="lv-card tall"><h3>Circles and shaded regions</h3><ul>
          <li>Area <b>πr²</b>, circumference <b>2πr</b>. Given the diameter? Halve it first.</li>
          <li><b>Shaded region</b> = big shape − small shape</li>
          <li>A circle inside a square touching all sides: diameter = side</li></ul>
          <h3>Coordinates</h3><ul><li>Distance: draw the right triangle, then a² + b² = c²</li><li>Slope = rise ÷ run</li></ul></div>
        <div class="lv-card tall"><h3>Solids and scale</h3><ul>
          <li>Cube: surface area = 6s², volume = s³</li><li>Box: volume = l × w × h</li>
          <li>Maps and scale drawings: set up a proportion</li></ul>
          <p class="mut">No formula sheet on the SSAT. These are worth memorizing.</p></div></div>`,
      notes: `Each bullet gets a question next. Ask her to say the circle formulas from memory before moving on.` },
    { ...q(Q, GEO, 'Circles', { id: 'circle', min: 1.5, title: 'Circles',
      stem: 'A circle has an area of 36π. What is its circumference?',
      ch: ['6π', '12π', '18π', '36π', '72π'], a: 1,
      why: 'πr² = 36π, so r = 6. Circumference = 2π(6) = 12π.' }) },
    { ...q(Q, GEO, 'Area & perimeter', { id: 'shade', min: 2, title: 'Shaded region',
      pass: `<svg viewBox="0 0 200 222" width="220" height="244" style="display:block;margin:6px auto" aria-label="A circle inside a square, touching all four sides; the corners are shaded"><rect x="10" y="10" width="180" height="180" fill="#b9c6ff" stroke="#14161c" stroke-width="3"/><circle cx="100" cy="100" r="90" fill="#fff" stroke="#14161c" stroke-width="3"/><text x="100" y="216" font-size="17" text-anchor="middle" fill="#14161c">10</text></svg>`,
      stem: 'A circle fits inside a square with side 10, touching all four sides. What is the area of the shaded corners?',
      ch: ['100 − 100π', '75', '100 − 10π', '25π', '100 − 25π'], a: 4,
      why: 'Square: 10 × 10 = 100. The circle\'s diameter is 10, so its radius is 5 and its area is 25π. Shaded = 100 − 25π (about 21.5). 100 − 100π is negative, so it can\'t be an area.',
      notes: `"100 − 100π" uses 10 as the radius. Ask whether an area can be negative.` }) },
    { ...q(Q, GEO, 'Coordinate geometry', { id: 'dist', min: 2, title: 'Coordinates',
      stem: 'What is the distance between the points (1, 2) and (7, 10)?',
      ch: ['6', '8', '10', '14', '100'], a: 2,
      why: 'Across: 7 − 1 = 6. Up: 10 − 2 = 8. The distance is the hypotenuse of a 6-8-10 right triangle: 10. 14 adds the legs; 100 forgets the square root.',
      notes: `Have her sketch the triangle on the slide. 6-8-10 is a 3-4-5 doubled.` }) },
    { ...q(Q, GEO, 'Volume', { id: 'cube', min: 2, title: 'Solids',
      stem: 'A cube has a surface area of 54 square inches. What is its volume, in cubic inches?',
      ch: ['9', '18', '27', '54', '81'], a: 2,
      why: '6 faces share 54, so each face is 9 square inches and each side is 3 inches. Volume = 3³ = 27.' }) },
    { ...q(Q, GEO, 'Scale', { id: 'scale', min: 1.5, title: 'Scale',
      stem: 'On a map, 2 inches represents 15 miles. Two towns are 9 inches apart on the map. How many miles apart are they?',
      ch: ['30', '45', '60', '67.5', '135'], a: 3,
      why: `${F(2, 15)} = ${F(9, 'd')}, so 2d = 135 and d = 67.5. Or: 1 inch is 7.5 miles, and 9 × 7.5 = 67.5.` }) },

    { id: 'data4', type: 'content', min: 2,
      title: 'Data: charts, counting, probability',
      html: `<div class="lv-cols"><div class="lv-card tall"><h3>Charts and tables</h3><ul>
          <li>Read the title and the units before the numbers</li><li>Percent of total = part ÷ total</li>
          <li>Percent change = change ÷ <u>original</u></li></ul></div>
        <div class="lv-card tall"><h3>Counting and chance</h3><ul>
          <li>Choices in a row: <b>multiply</b> (3 shirts × 4 pants = 12 outfits)</li>
          <li>Probability = what you want ÷ everything possible</li>
          <li>This <b>and</b> that, independent: multiply the probabilities</li></ul></div></div>` },
    { ...q(Q, DAT, 'Charts & tables', { id: 'chart', min: 1.5, title: 'Data',
      pass: `<table class="lv-table" style="width:100%;font-size:22px"><tr><th>Sport</th><th>Students</th></tr><tr><td>Soccer</td><td>8</td></tr><tr><td>Basketball</td><td>6</td></tr><tr><td>Swimming</td><td>4</td></tr><tr><td>Tennis</td><td>2</td></tr></table>`,
      stem: 'The table shows the favorite sports of a class. What percent of the class chose basketball or swimming?',
      ch: ['10%', '20%', '30%', '40%', '50%'], a: 4,
      why: '6 + 4 = 10 students out of 8 + 6 + 4 + 2 = 20, and 10 ÷ 20 = 50%.' }) },
    { ...q(Q, DAT, 'Counting', { id: 'count', min: 1.5, title: 'Data',
      stem: 'A sandwich shop offers 3 kinds of bread, 4 fillings and 2 sauces. How many different sandwiches can be made with one bread, one filling and one sauce?',
      ch: ['9', '12', '14', '24', '36'], a: 3,
      why: '3 × 4 × 2 = 24. Adding (3 + 4 + 2 = 9) is the trap.' }) },
    { ...q(Q, DAT, 'Probability', { id: 'prob', min: 1.5, title: 'Data',
      stem: 'A coin is flipped and a six-sided die is rolled. What is the probability of getting heads and an even number?',
      ch: [F(1, 12), F(1, 6), F(1, 4), F(1, 2), F(2, 3)], a: 2,
      why: `P(heads) = ${F(1, 2)} and P(even) = ${F(3, 6)} = ${F(1, 2)}. Both: ${F(1, 2)} × ${F(1, 2)} = ${F(1, 4)}.` }) },
    { ...q(Q, DAT, 'Percent change', { id: 'pchange', min: 1.5, title: 'Data',
      stem: 'A store sold 40 bikes in May and 50 bikes in June. By what percent did sales increase?',
      ch: ['10%', '20%', '25%', '50%', '125%'], a: 2,
      why: 'The change is 10, measured from the original 40: 10 ÷ 40 = 25%. 20% divides by the new number instead.' }) },

    { id: 'timed4', type: 'set', min: 12, minutes: 10,
      title: 'Timed set: 8 mixed questions, 10 minutes',
      notes: `Start the timer (10:00). Question 8 is the hard one; see whether she spends too long on it.`,
      qs: [
        { stem: 'A rectangle\'s perimeter is 36, and its length is twice its width. What is its area?', ch: ['36', '54', '72', '81', '144'], a: 2, section: Q, category: GEO, topic: 'Area & perimeter',
          why: 'Width w, length 2w: 2(w + 2w) = 36, so 6w = 36 and w = 6. Length 12, area 72.' },
        { stem: 'The angle at the top of an isosceles triangle measures 40°. What is the measure of each of the two equal base angles?', ch: ['40°', '50°', '70°', '80°', '140°'], a: 2, section: Q, category: GEO, topic: 'Angles',
          why: '180° − 40° = 140°, shared equally by the two base angles: 70° each.' },
        { stem: 'The mean of 6, 8, 10 and x is 9. What is x?', ch: ['9', '10', '11', '12', '13'], a: 3, section: Q, category: DAT, topic: 'Mean, median, mode',
          why: 'Total = 4 × 9 = 36. 6 + 8 + 10 = 24, so x = 12.' },
        { stem: 'One letter is picked at random from the word MATHEMATICS. What is the probability that it is a vowel?', ch: [F(3, 11), F(4, 11), F(5, 11), F(4, 7), F(7, 11)], a: 1, section: Q, category: DAT, topic: 'Probability',
          why: 'MATHEMATICS has 11 letters, and 4 of them are vowels (A, E, A, I): 4 out of 11.' },
        { stem: 'If the radius of a circle is doubled, its area is multiplied by:', ch: ['2', '3', '4', '6', '8'], a: 2, section: Q, category: GEO, topic: 'Circles',
          why: 'Area is πr². Doubling r multiplies r² by 4. Pick numbers: r = 1 gives π, r = 2 gives 4π.' },
        { stem: 'How many different three-digit numbers can be made from the digits 1, 2, 3 and 4 if no digit is used twice?', ch: ['12', '24', '27', '48', '64'], a: 1, section: Q, category: DAT, topic: 'Counting',
          why: '4 choices for the first digit, then 3, then 2: 4 × 3 × 2 = 24.' },
        { stem: 'If x + y = 10 and x − y = 4, what is xy?', ch: ['12', '21', '24', '28', '40'], a: 1, section: Q, category: ALG, topic: 'Equations',
          why: 'Add the equations: 2x = 14, so x = 7 and y = 3. xy = 21.' },
        { stem: 'A box is 4 cm by 5 cm by 6 cm, resting on its 4 cm by 5 cm side. What is the longest straight stick that can lie flat on the bottom of the box?', ch: ['5 cm', '√41 cm', '6.5 cm', '9 cm', '√77 cm'], a: 1, section: Q, category: GEO, topic: 'Right triangles',
          why: 'The longest line on a 4 by 5 rectangle is its diagonal: √(4² + 5²) = √41, about 6.4 cm. √77 is the diagonal through the whole box, which wouldn\'t lie flat.' }
      ] },

    { id: 'story', type: 'content', min: 1.5,
      title: 'Reading: stories',
      html: `<div class="lv-cols"><div class="lv-card tall"><h3>In a story, ask</h3><ul>
          <li>How does the character <b>feel</b>, and how do I know?</li><li>Does that <b>change</b>? Where?</li>
          <li>Why did the author include <b>this detail</b>?</li></ul></div>
        <div class="lv-card tall"><h3>Inference = proof</h3><p class="lv-rule">If you can't point to the words that prove it, it's not the answer.</p></div></div>`,
      notes: `Inference and main idea are where reading points are easiest to win back. Every answer today: she points to the proof with the pen.` },
    rd('Details & inference', { id: 'st1', min: 2,
      pass: `<p>Mira had practiced the solo for six weeks, but when the music teacher called her name, her hands felt like someone else's. She walked to the front of the room slowly, as if the floor might give way. Then she noticed her grandfather in the last row, his hat in his lap, nodding along to a song that had not started yet. Mira lifted the violin, found the first note, and did not look at the floor again.</p>`,
      stem: 'At the beginning of the passage, Mira most likely feels',
      ch: ['bored', 'angry', 'confused', 'proud', 'nervous'], a: 4,
      why: '"Her hands felt like someone else\'s" and walking "as if the floor might give way" show nerves. She practiced for six weeks, so she isn\'t confused about the music.',
      notes: `Ask her to circle the two phrases that prove it.` }),
    rd('Details & inference', { id: 'st2', min: 2,
      pass: `<p>Mira had practiced the solo for six weeks, but when the music teacher called her name, her hands felt like someone else's. She walked to the front of the room slowly, as if the floor might give way. Then she noticed her grandfather in the last row, his hat in his lap, <u>nodding along to a song that had not started yet</u>. Mira lifted the violin, found the first note, and did not look at the floor again.</p>`,
      stem: 'The underlined detail about her grandfather mainly suggests that he',
      ch: ['is listening to a different song', 'cannot hear well', 'wants to leave early', 'is confident in Mira and eager to hear her', 'is the music teacher'], a: 3,
      why: 'He\'s already nodding along before she plays: he expects it to go well. Right after she sees him, she plays without looking down, so his confidence helps her.',
      notes: `"Why did the author include this detail?" is a common SSAT question. The answer connects to what happens next.` }),
    rd('Main idea', { id: 'st3', min: 2,
      pass: `<p>Mira had practiced the solo for six weeks, but when the music teacher called her name, her hands felt like someone else's. She walked to the front of the room slowly, as if the floor might give way. Then she noticed her grandfather in the last row, his hat in his lap, nodding along to a song that had not started yet. Mira lifted the violin, found the first note, and did not look at the floor again.</p>`,
      stem: 'Which best describes how Mira changes over the passage?',
      ch: ['She goes from frightened to focused.', 'She goes from excited to disappointed.', 'She goes from confident to nervous.', 'She decides not to play.', 'She becomes angry at her grandfather.'], a: 0,
      why: 'She starts nervous (hands, floor) and ends focused ("did not look at the floor again"). The turning point is seeing her grandfather.' }),

    { id: 'syn4', type: 'set', min: 3, minutes: 2,
      title: 'Synonym round: 4 in 2 minutes',
      notes: `Vocabulary words, no roots to lean on this time. Any word she doesn't know goes on her list.`,
      qs: [
        { stem: W('TENACIOUS'), ch: ['lazy', 'thin', 'nervous', 'quiet', 'stubbornly determined'], a: 4, section: V, category: 'Synonyms', topic: 'Synonyms: vocabulary',
          why: 'Tenacious means holding on firmly, refusing to give up.' },
        { stem: W('CANDID'), ch: ['sweet', 'secret', 'shy', 'honest', 'bright'], a: 3, section: V, category: 'Synonyms', topic: 'Synonyms: vocabulary',
          why: 'Candid means open and honest. "Sweet" is the trap (candy).' },
        { stem: W('METICULOUS'), ch: ['very careful', 'messy', 'fast', 'loud', 'measured in meters'], a: 0, section: V, category: 'Synonyms', topic: 'Synonyms: vocabulary',
          why: 'Meticulous means paying careful attention to every detail.' },
        { stem: W('VIVID'), ch: ['dull', 'heavy', 'quick', 'brightly clear', 'alive'], a: 3, section: V, category: 'Synonyms', topic: 'Synonyms: vocabulary',
          why: 'Vivid means bright and clear ("vivid colors", "a vivid memory"). "Alive" shares the root but isn\'t the meaning.' }
      ] },

    { id: 'break', type: 'content', min: 2,
      title: 'The plan for the break',
      html: `<div class="lv-cols"><div class="lv-card tall"><h3>Before our next class</h3><ol>
          <li><b>Around Dec 26 or 27:</b> the <a href="/SSAT/diagnostic/" target="_blank" rel="noopener">SSAT diagnostic</a>, in one sitting with the timer.</li>
          <li><b>Another day:</b> <a href="/SSAT_VERBAL/#Synonyms%3A%20vocabulary" target="_blank" rel="noopener">Synonyms: vocabulary</a> and <a href="/SSAT_READ/#Vocabulary%20%26%20tone" target="_blank" rel="noopener">Vocabulary &amp; tone</a>.</li>
          <li><b>The other days:</b> rest. Enjoy the holiday.</li></ol></div>
        <div class="lv-card tall"><h3>On the diagnostic</h3><p class="lv-rule">Two passes.<br>Cross out one → <b>guess</b>.<br>Read <b>every</b> question.</p>
          <p class="mut">We'll go over it together on the 29th.</p></div></div>`,
      notes: `Assign it on her student page with "Homework from SSAT 4" and set the diagnostic's due date to December 27. Tell her parents the plan too if they're on the family page.` },
    { id: 'exit4', type: 'text', min: 2,
      title: 'Exit ticket',
      stem: 'What\'s the first thing you do on a shaded-region question? And on a story question about how a character feels?',
      placeholder: 'Type your answer…',
      notes: `Looking for: big shape minus small shape; find the words that prove the feeling.` },
    confPoll('conf4')
  ]
};

// ===== SSAT 5 · Tue Dec 29 =====
const pass5 = `<p>Many people think of libraries as quiet warehouses for books. That picture is out of date. In a typical week, the library in our town lends tools and telescopes, hosts a coding club, and helps dozens of people apply for jobs. Some residents argue that the library should cut these programs and "stick to books." But a library has always been a place where anyone can get what they need in order to learn, and today that means more than books.</p>`;
const poem = `<p><b>Who Has Seen the Wind?</b><br><i>Christina Rossetti, 1872</i></p><p>Who has seen the wind?<br>Neither I nor you:<br>But when the leaves hang trembling,<br>The wind is passing through.</p><p>Who has seen the wind?<br>Neither you nor I:<br>But when the trees bow down their heads,<br>The wind is passing by.</p>`;
const ssat5 = {
  id: 'ssat-5',
  exam: 'SSAT',
  title: 'SSAT 5 · Reading deep dive and full-pace math',
  homework: [{ kind: 'drill', path: '/SSAT_READ/', tab: 'Poetry' }, { kind: 'drill', path: '/SSAT_VERBAL/', tab: 'Timed set' }],
  homeworkNote: 'Light week. Poetry tab and the Verbal timed set, then rest before Saturday\'s practice test.',
  summary: 'Planned for Tuesday, December 29. Opens with a review of SSAT 4 and a look at her diagnostic from the break. Then reading: question types, a poem and an argument passage (main idea, inference, tone, purpose). A 12-question math set at real test pace, and the plan for Saturday\'s full practice test.',
  slides: [
    { id: 'welcome', type: 'title', min: 1,
      title: 'Reading deep dive',
      sub: 'SSAT session 5 · Review, your diagnostic, reading every question type, a math set at test pace, and the plan for Saturday.',
      notes: `Before class, open her progress page: the diagnostic from the break shows by section and topic. Pick the two or three topics with the most misses for the board slide.` },

    // review of SSAT 4
    { ...q(Q, GEO, 'Circles', { id: 'r-circle', min: 1, title: 'Review: circles',
      stem: 'What is the area of a circle with a diameter of 10?',
      ch: ['5π', '10π', '20π', '25π', '100π'], a: 3,
      why: 'Radius = 5, so the area is π(5²) = 25π. 100π uses the diameter as the radius.',
      notes: `<b>Review block (about 8 minutes): SSAT 4's main topics with new questions.</b>` }) },
    { ...q(Q, DAT, 'Counting', { id: 'r-count', min: 1, title: 'Review: counting',
      stem: 'Sam has 4 shirts and 3 pairs of pants. How many different outfits of one shirt and one pair of pants can he make?',
      ch: ['7', '12', '16', '24', '64'], a: 1,
      why: '4 × 3 = 12. Multiply, don\'t add.' }) },
    { ...q(Q, DAT, 'Percent change', { id: 'r-pct', min: 1.5, title: 'Review: percent change',
      stem: 'A price fell from $60 to $45. By what percent did it decrease?',
      ch: ['15%', '20%', '25%', '33⅓%', '45%'], a: 2,
      why: 'The change is $15, from the original $60: 15 ÷ 60 = 25%. 33⅓% divides by the new price.' }) },
    { ...q(Q, GEO, 'Coordinate geometry', { id: 'r-dist', min: 1.5, title: 'Review: coordinates',
      stem: 'What is the distance between (0, 0) and (5, 12)?',
      ch: ['5', '12', '13', '17', '169'], a: 2,
      why: 'Legs 5 and 12, so the distance is the hypotenuse of a 5-12-13 triangle: 13. 17 adds the legs; 169 forgets the square root.' }) },
    rd('Details & inference', { id: 'r-infer', min: 1.5, title: 'Review: inference',
      pass: `<p>When the bell rang, Theo was already standing at the door, his coat buttoned and his backpack on both shoulders.</p>`,
      stem: 'Based on the sentence, Theo is most likely',
      ch: ['eager to leave', 'afraid of the bell', 'new to the school', 'late for class', 'hoping to stay after school'], a: 0,
      why: 'Ready before the bell, coat on, backpack on: he wants to go. Nothing suggests fear or that he\'s new.',
      notes: `One sentence, one inference. Ask which words prove it.` }),
    { id: 'rv5', type: 'review', count: 5, min: 5,
      notes: `Five questions from topics she has missed lately (drills, homework, the diagnostic, earlier classes), picked when the class opens. The panel on the right says which topics and why. A miss here keeps the topic on her review list.` },

    { id: 'diag', type: 'poll', min: 1.5, multi: true,
      title: 'Your diagnostic',
      stem: 'How did the diagnostic over the break go? Pick all that are true.',
      ch: ['I finished every section', 'I ran out of time somewhere', 'I used the guessing rule', 'Some questions were about things we haven\'t covered', 'It felt easier than the real test'],
      notes: `Compare with her actual results on the progress page. If she skipped it, plan to have her do the Quant part on her own before Saturday.` },
    { id: 'diag-board', type: 'board', min: 4,
      title: 'Your diagnostic: the misses worth fixing',
      prompt: 'Work through the two or three topics where the diagnostic showed the most misses.',
      notes: `Use her progress page for the list. Pick misses that are habits (what did they ask for, flip the sign, mean → total) before ones that need new content.` },

    { id: 'qtypes', type: 'content', min: 3,
      title: 'Every reading question type',
      html: `<table class="lv-table big"><tr><th>The question says</th><th>It wants</th><th>Watch out for</th></tr>
        <tr><td>"mainly about", "main idea"</td><td>the whole passage</td><td>one detail</td></tr>
        <tr><td>"it can be inferred", "suggests"</td><td>what must be true</td><td>what could be true</td></tr>
        <tr><td>"the author's attitude", "tone"</td><td>how the author feels</td><td>extreme words</td></tr>
        <tr><td>"in order to", "mainly serves to"</td><td>why a part is there</td><td>what it says instead of why</td></tr>
        <tr><td>"most nearly means"</td><td>the meaning in this sentence</td><td>the most common meaning</td></tr></table>`,
      notes: `Reading on the real test is 40 questions in 40 minutes, about a minute per question including the reading. Have her read the table aloud.` },
    rd('Poetry', { id: 'p1', min: 2,
      pass: poem,
      stem: 'The poem\'s main point is that',
      ch: ['wind is dangerous to trees', 'people should stay inside on windy days', 'the speaker has seen the wind', 'leaves are afraid of storms', 'the wind can be known by what it does, even though it can\'t be seen'], a: 4,
      why: 'Nobody has seen the wind, "but" we see the leaves tremble and the trees bow. The poem says we know it by its effects.',
      notes: `Poems on the SSAT are short. Read it twice. The "but" in each stanza is the key.` }),
    rd('Poetry', { id: 'p2', min: 1.5,
      pass: poem,
      stem: 'The phrase "the trees bow down their heads" is an example of',
      ch: ['a simile', 'alliteration', 'a rhyme', 'personification', 'exaggeration'], a: 3,
      why: 'Trees don\'t have heads or bow; the poem gives them human actions. That\'s personification. A simile would use "like" or "as".',
      notes: `Quick terms check: simile (like/as), personification (human traits), alliteration (repeated first sounds).` }),
    rd('Poetry', { id: 'p3', min: 1.5,
      pass: poem,
      stem: 'How is the second stanza related to the first?',
      ch: ['It disagrees with the first stanza.', 'It answers the question with a name.', 'It describes a different season.', 'It repeats the first stanza\'s pattern with a stronger image.', 'It introduces a new speaker.'], a: 3,
      why: 'Same question, same "Neither… nor", same "But when…". Trembling leaves become whole trees bowing: a stronger sign of the wind.' }),
    rd('Main idea', { id: 'a1', min: 2,
      pass: pass5,
      stem: 'The author\'s main purpose is to',
      ch: ['argue that a modern library offers more than books and should keep doing so', 'complain about noisy libraries', 'describe the history of libraries', 'explain how to apply for a job', 'list the books a library owns'], a: 0,
      why: 'The author corrects an "out of date" picture and answers the residents who want to cut programs. That\'s an argument for keeping them.' }),
    rd('Vocabulary & tone', { id: 'a2', min: 1.5,
      pass: pass5,
      stem: 'The author\'s attitude toward the town library is best described as',
      ch: ['indifferent', 'supportive', 'sarcastic', 'fearful', 'disappointed'], a: 1,
      why: 'The author defends the library\'s programs. "Disappointed" would fit the residents the author disagrees with, not the author.' }),
    rd('Details & inference', { id: 'a3', min: 1.5,
      pass: pass5,
      stem: 'The author mentions tools and telescopes mainly in order to',
      ch: ['prove that libraries are warehouses', 'show that the library needs more money', 'criticize the coding club', 'describe the author\'s hobbies', 'give examples of things the library offers besides books'], a: 4,
      why: 'Right after "That picture is out of date," the list shows what the library does besides books.',
      notes: `"In order to" questions ask why, not what. The sentence right before usually tells you.` }),

    { id: 'timed5', type: 'set', min: 18, minutes: 15,
      title: 'Half a math section: 12 questions, 15 minutes',
      notes: `Real test pace (75 seconds a question). This is the last timed math before Saturday, so treat it like the real thing: two passes, guessing rule, no going back to old slides. Go over pace first, then misses.`,
      qs: [
        { stem: 'What is 0.25 × 48 ÷ 0.5?', ch: ['6', '12', '24', '48', '96'], a: 2, section: Q, category: NUM, topic: 'Decimals',
          why: '0.25 × 48 = 12, and 12 ÷ 0.5 = 24. Dividing by a half doubles.' },
        { stem: `If ${F(3, 5)} of a number is 27, what is ${F(2, 3)} of the number?`, ch: ['18', '27', '30', '36', '45'], a: 2, section: Q, category: NUM, topic: 'Fractions',
          why: `The number is 27 ÷ ${F(3, 5)} = 45, and ${F(2, 3)} of 45 is 30.` },
        { stem: 'If 4(x − 1) = 2(x + 5), what is x?', ch: ['3', '4.5', '6', '7', '9'], a: 3, section: Q, category: ALG, topic: 'Equations',
          why: '4x − 4 = 2x + 10, so 2x = 14 and x = 7.' },
        { stem: 'Which of the following is greatest?', ch: ['0.3', F(2, 7), F(5, 16), F(1, 3), '0.33'], a: 3, section: Q, category: NUM, topic: 'Comparing numbers',
          why: `${F(1, 3)} = 0.333…, just above 0.33. ${F(5, 16)} = 0.3125 and ${F(2, 7)} ≈ 0.286.` },
        { stem: 'A $40 item is marked up 20%, and then the new price is discounted 20%. What is the final price?', ch: ['$32.00', '$38.40', '$40.00', '$41.60', '$48.00'], a: 1, section: Q, category: NUM, topic: 'Percents',
          why: '$40 × 1.2 = $48, then $48 × 0.8 = $38.40. Not back to $40: the discount comes off a bigger number.' },
        { stem: 'What is the slope of the line through (0, 3) and (2, 7)?', ch: ['−2', '½', '1', '2', '4'], a: 3, section: Q, category: GEO, topic: 'Coordinate geometry',
          why: 'Rise 7 − 3 = 4 over run 2 − 0 = 2: slope 2.' },
        { stem: 'In a class of 30 students, 12 are boys. What percent of the class are girls?', ch: ['12%', '18%', '40%', '60%', '72%'], a: 3, section: Q, category: NUM, topic: 'Percents',
          why: '18 girls out of 30: 18 ÷ 30 = 60%. 40% is the boys.' },
        { stem: 'What is the measure of each interior angle of a regular octagon?', ch: ['108°', '120°', '135°', '140°', '1,080°'], a: 2, section: Q, category: GEO, topic: 'Angles',
          why: '(8 − 2) × 180° = 1,080° in all, shared by 8 equal angles: 135° each.' },
        { stem: `If ${F('x', 3)} + ${F('x', 6)} = 5, what is x?`, ch: ['5', '6', '9', '10', '15'], a: 3, section: Q, category: ALG, topic: 'Equations',
          why: `${F('2x', 6)} + ${F('x', 6)} = ${F('3x', 6)} = ${F('x', 2)} = 5, so x = 10. Or plug in 10: 10/3 + 10/6 = 20/6 + 10/6 = 5. ✔` },
        { stem: 'The average of five consecutive integers is 21. What is the largest of them?', ch: ['21', '22', '23', '24', '25'], a: 2, section: Q, category: DAT, topic: 'Mean, median, mode',
          why: 'The middle one is the average, 21: they are 19, 20, 21, 22, 23.' },
        { stem: 'A cylinder has a radius of 2 and a height of 5. What is its volume?', ch: ['10π', '20π', '40π', '50π', '100π'], a: 1, section: Q, category: GEO, topic: 'Volume',
          why: 'Volume = πr²h = π(4)(5) = 20π.' },
        { stem: 'Two numbers have a sum of 20 and a difference of 6. What is their product?', ch: ['70', '84', '91', '96', '100'], a: 2, section: Q, category: ALG, topic: 'Equations',
          why: 'Add: twice the bigger number is 26, so the numbers are 13 and 7. 13 × 7 = 91.' }
      ] },

    { id: 'pt-plan', type: 'content', min: 2,
      title: 'Saturday: the full practice test',
      html: `<table class="lv-table"><tr><th>Section</th><th>Time</th><th>Questions</th></tr>
        <tr><td>Writing sample</td><td>25 min</td><td>1 story or essay</td></tr><tr><td><i>Break</i></td><td>10 min</td><td></td></tr>
        <tr><td>Quantitative 1</td><td>30 min</td><td>25</td></tr><tr><td>Reading</td><td>40 min</td><td>40</td></tr>
        <tr><td><i>Break</i></td><td>10 min</td><td></td></tr><tr><td>Verbal</td><td>30 min</td><td>60</td></tr>
        <tr><td>Quantitative 2</td><td>30 min</td><td>25</td></tr></table>
        <p class="mut">Just like test day: no going back to an earlier section, no calculator, and the guessing rule all the way through. Get a good night's sleep Friday.</p>`,
      notes: `The real test ends with a 15-minute unscored experimental section; we skip it on Saturday. Confirm the time with her family and have the practice test (book or PDF) ready.` },
    { id: 'exit5', type: 'text', min: 2,
      title: 'Exit ticket',
      stem: 'A question asks why the author included a detail. Where in the passage do you look first?',
      placeholder: 'Type your answer…',
      notes: `Looking for: the sentence right before or after the detail, to see what it supports.` },
    confPoll('conf5'),
    { id: 'hw5', type: 'content', min: 1.5,
      title: 'Before Saturday',
      html: `<div class="lv-cols"><div class="lv-card tall"><h3>Light practice</h3><ol>
          <li><a href="/SSAT_READ/#Poetry" target="_blank" rel="noopener">Reading</a>: the <b>Poetry</b> tab.</li>
          <li><a href="/SSAT_VERBAL/#Timed%20set" target="_blank" rel="noopener">Verbal</a>: the <b>Timed set</b> tab.</li>
          <li>Friday: rest.</li></ol></div>
        <div class="lv-card tall"><h3>Saturday</h3><p class="lv-rule">Two passes.<br>Cross out one → <b>guess</b>.<br>Read <b>every</b> question.</p></div></div>`,
      notes: `Assign it with "Homework from SSAT 5".` }
  ]
};

// ===== SSAT 6 · Sat Jan 2: full practice test =====
const ssat6 = {
  id: 'ssat-6',
  exam: 'SSAT',
  title: 'SSAT 6 · Full practice test',
  homework: [{ kind: 'writing', path: '/SSAT/writing/' }],
  homeworkNote: 'If you didn\'t finish the writing sample today, write one on the site before Thursday.',
  summary: 'Planned for Saturday, January 2. A short warm-up on SSAT 5\'s main topics, then she takes a full official practice test under real timing (about 2 hours 50 minutes with breaks). Afterwards, enter her answers on the official test page so the results are ready to go over on January 7.',
  slides: [
    { id: 'welcome', type: 'title', min: 1,
      title: 'Test-day rehearsal',
      sub: 'SSAT session 6 · A quick warm-up, then a full practice test under real timing.',
      notes: `Have the official practice test ready (book or PDF), plus a timer, pencils and scratch paper. Make sure the test is set up on your dashboard (Official practice tests) so you can enter her answers afterwards.` },
    { ...q(Q, NUM, 'Pacing', { id: 'r-pace', min: 1, title: 'Warm-up: your plan',
      stem: 'You\'re 20 minutes into a 30-minute math section and you\'ve answered 18 of 25 questions, skipping a few hard ones. What now?',
      ch: ['Start over from question 1', 'Go back to the skipped ones: solve, or cross out and guess', 'Leave the rest blank', 'Guess C on everything left', 'Spend the 10 minutes checking the easy ones'], a: 1,
      why: 'That\'s pass 2: back to the circled questions. Solve what you can; where you can cross out at least one choice, guess. Don\'t forget the questions you never reached.',
      notes: `<b>Warm-up (about 5 minutes) on SSAT 5's main topics and the pacing plan.</b>` }) },
    rd('Vocabulary & tone', { id: 'r-tone', min: 1.5, title: 'Warm-up: tone',
      pass: `<p>The new playground opened on Saturday, and the line of children waiting to try the zip line stretched all the way to the parking lot. "We had no idea," said the park director, grinning, "that we'd need a second zip line by lunchtime."</p>`,
      stem: 'The park director\'s attitude is best described as',
      ch: ['worried', 'delighted', 'annoyed', 'confused', 'indifferent'], a: 1,
      why: '"Grinning" and a long line of eager kids: he\'s pleased, not worried. The joke about needing a second zip line is happy surprise.' }),
    { ...q(Q, GEO, 'Volume', { id: 'r-vol', min: 1, title: 'Warm-up: one more',
      stem: 'A box is 3 inches wide, 4 inches long and 5 inches tall. What is its volume?',
      ch: ['12', '20', '47', '60', '94'], a: 3,
      why: '3 × 4 × 5 = 60 cubic inches. 94 is the surface area.' }) },
    { id: 'rules', type: 'content', min: 2,
      title: 'Today runs like test day',
      html: `<table class="lv-table"><tr><th>Section</th><th>Time</th></tr>
        <tr><td>Writing sample</td><td>25 min</td></tr><tr><td><i>Break</i></td><td>10 min</td></tr><tr><td>Quantitative 1</td><td>30 min</td></tr>
        <tr><td>Reading</td><td>40 min</td></tr><tr><td><i>Break</i></td><td>10 min</td></tr><tr><td>Verbal</td><td>30 min</td></tr><tr><td>Quantitative 2</td><td>30 min</td></tr></table>
        <p class="lv-rule" style="margin-top:14px">Finished a section early? Check that section only. No going back, no calculator.</p>`,
      notes: `Run the timer yourself. Breaks are real breaks: water, snack, stretch. Don't go over answers during breaks.` },
    { id: 'go', type: 'content', min: 165,
      title: 'Practice test in progress',
      html: `<div class="lv-cols"><div class="lv-card tall"><h3>Remember</h3><p class="lv-rule">Two passes.<br>Cross out one → <b>guess</b>.<br>Read <b>every</b> question.</p></div>
        <div class="lv-card tall"><h3>Reading</h3><p>Go back to the passage for every question. Point to the proof.</p><h3>Verbal</h3><p>Bridge sentences, roots, about 30 seconds each.</p></div></div>`,
      notes: `Leave this slide up while she works. After the test, enter her answers on <a href="/SSAT/official/" target="_blank" rel="noopener">the official test page</a> (you can do it after class) so you have the results for January 7.` },
    { id: 'after', type: 'text', min: 3,
      title: 'How did it go?',
      stem: 'Which section felt hardest, and where did time feel tight?',
      placeholder: 'Type your answer…',
      notes: `Don't score it together now: she's tired. Note what she says and compare with the results before Thursday.` },
    confPoll('conf6')
  ]
};

// ===== SSAT 7 · Thu Jan 7: the last class =====
const ssat7 = {
  id: 'ssat-7',
  exam: 'SSAT',
  title: 'SSAT 7 · The practice test, and ready for test day',
  summary: 'Planned for Thursday, January 7, a day or two before the test. Reviews the main topics of the whole course, goes over the practice test misses, a short confidence-building mixed set, and test-day logistics. No new material.',
  slides: [
    { id: 'welcome', type: 'title', min: 1,
      title: 'Ready for test day',
      sub: 'SSAT session 7 · Your practice test, one review of everything, and the plan for test day. Nothing new today.',
      notes: `Before class, enter her practice-test answers on the official test page if you haven't, and look at the results by section and category. Keep the mood confident: this class is about what she does well.` },
    { id: 'pt-scores', type: 'content', min: 4,
      title: 'Your practice test',
      html: `<div class="lv-cols"><div class="lv-card tall"><h3>What went well</h3><p class="mut">Lucas will show you on screen.</p></div><div class="lv-card tall"><h3>The points still on the table</h3><p class="mut">Usually habits, not new topics.</p></div></div>`,
      notes: `Share your screen or the progress page and fill these two in out loud. Lead with what improved since the first score report (blanks, pacing, guessing). Then the two or three misses that are habits.` },
    { id: 'pt-board', type: 'board', min: 10,
      title: 'Practice test: the misses worth one more look',
      prompt: 'Work through the misses that are habits: what did they ask for, flip the sign, mean → total, go back to the passage.',
      notes: `Pick at most five. Skip anything that would need a new topic two days before the test.` },

    // review of the whole course
    { id: 'rv', type: 'set', min: 9, minutes: 7,
      title: 'One question from every class: 6 in 7 minutes',
      notes: `A confidence set: one question for each main topic of the course (guessing and pacing, algebra, geometry, data, reading, verbal). Everything here should feel familiar.`,
      qs: [
        { stem: 'If 3(x + 4) = 27, what is the value of x + 4?', ch: ['5', '9', '12', '15', '27'], a: 1, section: Q, category: ALG, topic: 'Equations',
          why: 'Divide by 3: x + 4 = 9. They asked for x + 4, not x (5).' },
        { stem: 'If 8 − 4n > 20, which must be true?', ch: ['n > 3', 'n < 3', 'n > −3', 'n < −3', 'n > −7'], a: 3, section: Q, category: ALG, topic: 'Inequalities',
          why: '−4n > 12. Divide by −4 and flip: n < −3.' },
        { stem: 'The average of three numbers is 14. Two of them are 10 and 15. What is the third?', ch: ['12', '14', '15', '17', '42'], a: 3, section: Q, category: DAT, topic: 'Mean, median, mode',
          why: 'Total = 3 × 14 = 42. 42 − 10 − 15 = 17.' },
        { stem: 'A circle has a circumference of 18π. What is its area?', ch: ['9π', '18π', '36π', '81π', '324π'], a: 3, section: Q, category: GEO, topic: 'Circles',
          why: '2πr = 18π, so r = 9 and the area is 81π.' },
        { stem: `${W('Chapter')} is to ${W('novel')} as`, ch: ['actor is to play', 'scene is to camera', 'word is to letter', 'author is to book', 'verse is to poem'], a: 4, section: V, category: ANA, topic: 'Part & whole',
          why: 'A chapter is part of a novel; a verse is part of a poem. "Word is to letter" is backwards (the letter is part of the word).' },
        { stem: W('BENEVOLENT'), ch: ['kind', 'loud', 'jealous', 'clever', 'weak'], a: 0, section: V, category: 'Synonyms', topic: 'Synonyms: roots',
          why: '"Bene" means good: benevolent means kind and well-meaning.' }
      ] },
    rd('Details & inference', { id: 'last-read', min: 2, title: 'One more passage',
      pass: `<p>Grandma Rosa never wrote her recipes down. "A recipe," she liked to say, "is just a story you tell with your hands." So when my brother decided to make her lemon cake for her eightieth birthday, he spent three afternoons in her kitchen, watching, asking questions, and tasting. The cake he finally baked was lopsided. She ate two slices and asked him to write the recipe down.</p>`,
      stem: 'Grandma Rosa\'s request at the end most likely shows that she',
      ch: ['did not like the cake', 'thought he should stop baking', 'had forgotten the recipe', 'wanted to enter the cake in a contest', 'was touched by his effort and wanted her recipe kept'], a: 4,
      why: 'She never wrote recipes down, yet after two slices she asks him to write this one down: the cake and his effort mattered to her. The lopsided shape didn\'t bother her.',
      notes: `Last reading habit check: point to the proof ("never wrote her recipes down" + "asked him to write the recipe down").` }),

    { id: 'rules7', type: 'content', min: 3,
      title: 'Your five rules for test day',
      html: `<ol class="lv-rule" style="font-size:28px;line-height:1.6;padding-left:52px">
        <li>Read <b>every</b> question. The last ones count as much as the first.</li>
        <li>Two passes in every math section. Stuck at a minute? Circle it and move on.</li>
        <li>Cross out one choice → <b>guess</b>. Can't cross out any → leave it blank.</li>
        <li>Underline <b>what they ask for</b> before you solve.</li>
        <li>Reading: <b>go back to the passage</b>. Verbal: <b>bridge sentences and roots</b>.</li></ol>`,
      notes: `Have her read them aloud. These five cover nearly every point she gained in the course.` },
    { id: 'day', type: 'content', min: 3,
      title: 'Test day',
      html: `<div class="lv-cols"><div class="lv-card tall"><h3>Bring</h3><ul>
          <li>Your <b>admission ticket</b> (printed or on a phone)</li><li>Sharpened <b>pencils</b> and an eraser</li>
          <li>ID only if your ticket says your location needs it</li><li>A snack and water for the breaks</li></ul>
          <h3>Leave home</h3><ul><li>Calculator, watch or fitness tracker</li><li>Your phone goes off, in a bag, until the end</li></ul></div>
        <div class="lv-card tall"><h3>The night before and morning of</h3><ul>
          <li>No studying the night before. Sleep.</li><li>A real breakfast</li>
          <li>Arrive <b>30 to 45 minutes early</b>: late students can't get in once testing starts</li>
          <li>Check your ticket for the start time and address</li></ul></div></div>`,
      notes: `This follows SSAT's test-day page for the paper test at a test center. If she's testing at a Prometric center or at home, the rules differ: check her admission ticket together.` },
    { id: 'exit7', type: 'text', min: 2,
      title: 'Last exit ticket',
      stem: 'What\'s your plan when you hit a question you can\'t start?',
      placeholder: 'Type your answer…',
      notes: `Looking for: circle it, move on, come back in pass 2; cross out and guess if she can eliminate one. End on her strengths.` },
    confPoll('conf7')
  ]
};

// ---------- ACT Math lectures (from the Almond Tree ACT Math lectures 1 and 2, updated for the enhanced ACT) ----------
// Every practice item is a 4-choice question now, like the enhanced ACT (it dropped from 5 choices to 4 in 2025).
const M = rows => `<span class="mx" style="grid-template-columns:repeat(${rows[0].length},auto)">${rows.flat().map(v => `<i>${String(v).replace(/^-/, '−')}</i>`).join('')}</span>`;
const FR = (t, b) => `<span class="frac"><span>${t}</span><span>${b}</span></span>`;
const LOG = (b, n) => `log<sub>${b}</sub>(${n})`;
const AM = 'Math', PHM = 'Preparing for Higher Math', IES = 'Integrating Essential Skills';
const am = (topic, o) => ({ type: 'mc', section: AM, category: PHM, topic, ...o });
const amq = (topic, o) => ({ section: AM, category: PHM, topic, ...o });

const actMath1 = {
  id: 'act-math-1',
  exam: 'ACT',
  selfStudy: true,
  title: 'ACT Math 1 · Matrices, logs and sequences',
  summary: 'What the math section looks like on the enhanced ACT, then three topics the ACT tests that most school courses rush: matrix arithmetic, logarithms, and arithmetic and geometric sequences.',
  slides: [
    { id: 'welcome', type: 'title', min: 2,
      title: 'Matrices, logs and sequences',
      sub: 'ACT Math lecture 1: how the math section works now, then three topics that show up on the ACT more than in most math classes.',
      notes: `Set expectations: these are "know the rule, get the points" topics. Most students skip them in school, so a few minutes here is worth easy points.` },

    { id: 'format', type: 'content', min: 4,
      title: 'The ACT math section, as of 2025',
      html: `<div class="lv-cols"><div class="lv-card tall"><h3>The basics</h3><ul>
          <li><b>45 questions in 50 minutes</b>, about 67 seconds each</li>
          <li><b>4 answer choices</b> per question (it used to be 5)</li>
          <li>Calculator allowed on the whole section</li>
          <li>9 of the 45 are unscored try-out questions, and you can't tell which, so treat every question as real</li>
          <li>Your composite is English, Math and Reading. Science is optional now.</li></ul></div>
        <div class="lv-card tall"><h3>What's on it</h3>
          <table class="lv-table"><tr><td><b>Preparing for Higher Math</b></td><td><b>about 80%</b></td></tr>
          <tr><td style="padding-left:20px">Number &amp; quantity</td><td>10–12%</td></tr><tr><td style="padding-left:20px">Algebra</td><td>17–20%</td></tr><tr><td style="padding-left:20px">Functions</td><td>17–20%</td></tr>
          <tr><td style="padding-left:20px">Geometry</td><td>17–20%</td></tr><tr><td style="padding-left:20px">Statistics &amp; probability</td><td>12–15%</td></tr>
          <tr><td><b>Integrating Essential Skills</b></td><td><b>about 20%</b></td></tr></table>
          <p class="mut" style="font-size:20px">Essential skills: rates and percents, proportions, area and volume, averages, in multi-step problems.</p></div></div>`,
      notes: `<b>Updated from the 2024 slide</b>, which said 60 questions in 60 minutes with essential skills at 40–43%. The enhanced ACT (online since April 2025, on paper since September 2025) is shorter, has 4 choices, and shifted weight toward Preparing for Higher Math.<br>Point out: with 4 choices, a blind guess is right 25% of the time, and there's no penalty for wrong answers, so never leave one blank.` },

    { ...am('Pacing', { id: 'pace', min: 1.5, title: 'Quick check',
      stem: 'You have 50 minutes for 45 questions. About how long is that per question?',
      ch: ['45 seconds', 'About 1 minute', 'About 1 minute 7 seconds', 'About 1 minute 20 seconds'], a: 2,
      why: '50 minutes is 3,000 seconds, and 3,000 ÷ 45 ≈ 67 seconds. The early questions are usually quicker, so bank time there for the harder ones at the end.',
      notes: `Quick warm-up so she sees the pace. Ask what she does when a question passes 90 seconds (mark it, guess, move on).` }) },

    { id: 'mx', type: 'content', min: 2,
      title: 'Matrices',
      html: `<div class="lv-cols"><div class="lv-card tall"><h3>What a matrix is</h3>
          <p>A grid of numbers, described by its <b>rows × columns</b>.</p>
          <p style="display:flex;gap:24px;align-items:center">${M([[1, 3], [2, 7], [8, 1]])}<span>This is a <b>3 × 2</b> matrix:<br>3 rows, 2 columns.</span></p></div>
        <div class="lv-card tall"><h3>What the ACT asks you to do</h3><ul><li>add and subtract</li><li>multiply by a number (a "scalar")</li><li>multiply two matrices</li><li>know when an operation is impossible</li></ul>
          <p class="mut" style="font-size:20px">Not on the SAT, but it can show up on the ACT.</p></div></div>`,
      notes: `Rows first, then columns, always. Have her say the size of the example out loud.` },

    { id: 'mx-add', type: 'content', min: 2,
      title: 'Adding and subtracting matrices',
      html: `<p class="lv-rule">Only works when both matrices are the <u>same size</u>. Add or subtract the numbers in matching spots.</p>
        <p style="font-size:34px;display:flex;gap:18px;align-items:center;margin-top:20px">${M([[1, 3], [5, 7]])} + ${M([[3, 4], [6, 1]])} = ${M([[4, 7], [11, 8]])}</p>
        <p class="mut">Top left: 1 + 3 = 4. Bottom left: 5 + 6 = 11. And so on.</p>`,
      notes: `Use the pen to circle matching positions in the same color.` },

    { ...am('Matrices', { id: 'mx-p1', min: 1.5, title: 'Practice',
      stem: `${M([[3, 3], [7, 9]])} − ${M([[3, 2], [8, 1]])} = ?`,
      ch: [M([[0, 1], [-1, 8]]), M([[0, 1], [1, 8]]), M([[6, 5], [15, 10]]), M([[0, -1], [-1, -8]])], a: 0,
      why: '3 − 3 = 0, 3 − 2 = 1, 7 − 8 = −1, 9 − 1 = 8. The second choice drops the negative sign on 7 − 8; the third adds instead of subtracting.',
      notes: `Most common slip: 7 − 8 written as 1.` }) },
    { ...am('Matrices', { id: 'mx-p2', min: 1.5, title: 'Practice',
      stem: `${M([[3, 2, 3], [7, 9, 6]])} + ${M([[3, 7, 2], [6, 2, 1]])} = ?`,
      ch: [M([[6, 9, 5], [13, 11, 7]]), M([[6, 9, 5], [13, 11, 5]]), M([[0, -5, 1], [1, 7, 5]]), M([[6, 9, 6], [13, 11, 7]])], a: 0,
      why: 'Add matching spots: 3+3, 2+7, 3+2 on top (6, 9, 5) and 7+6, 9+2, 6+1 on the bottom (13, 11, 7).' }) },
    { ...am('Matrices', { id: 'mx-p3', min: 1.5, title: 'Practice',
      stem: `${M([[3, 2, 3], [7, 9, 6]])} + ${M([[3, 5], [1, 6]])} = ?`,
      ch: [M([[6, 7, 3], [8, 15, 6]]), M([[6, 7], [8, 15]]), 'Not possible: the matrices are different sizes', M([[6, 7, 6], [8, 15, 12]])], a: 2,
      why: 'A 2 × 3 matrix and a 2 × 2 matrix aren\'t the same size, so they can\'t be added. On the ACT this shows up as "undefined" or "not possible".',
      notes: `If she picks a matrix, ask "where does the 3 in the top right go?" Nothing matches it.` }) },

    { id: 'mx-scalar', type: 'content', min: 1,
      title: 'Multiplying by a number',
      html: `<p class="lv-rule">Multiply <u>every</u> number in the matrix by it.</p>
        <p style="font-size:34px;display:flex;gap:18px;align-items:center;margin-top:20px">3 ${M([[1, 3], [5, 7]])} = ${M([[3, 9], [15, 21]])}</p>`,
      notes: `Quick one. Ask what −2 times the same matrix would be (−2, −6, −10, −14).` },

    { id: 'mx-mult', type: 'content', min: 3,
      title: 'Multiplying two matrices',
      html: `<div class="lv-cols"><div class="lv-card tall"><h3>When can you?</h3>
          <p>Columns of the first = rows of the second.</p>
          <p style="font-size:30px"><b>(2 × <u>3</u>)</b> times <b>(<u>3</u> × 2)</b> ✓</p>
          <p>The answer is <b>rows of the first × columns of the second</b>: here, 2 × 2.</p></div>
        <div class="lv-card tall"><h3>How</h3><p>Each spot in the answer is a <b>row</b> of the first times a <b>column</b> of the second: multiply in pairs, then add.</p>
          <p style="font-size:28px;display:flex;gap:12px;align-items:center">${M([[3, 2, 3], [7, 9, 6]])} × ${M([[2, 1], [5, 6], [3, 1]])}</p>
          <p style="font-size:23px">Top left = row 1 · column 1 = (3)(2) + (2)(5) + (3)(3) = <b>25</b><br>Top right = row 1 · column 2 = (3)(1) + (2)(6) + (3)(1) = <b>18</b></p></div></div>`,
      notes: `Trace row 1 and column 1 with the highlighter on her screen while you say it. Then let her do the bottom row on the next slide.` },
    { ...am('Matrices', { id: 'mx-p4', min: 2, title: 'Finish the product',
      stem: `${M([[3, 2, 3], [7, 9, 6]])} × ${M([[2, 1], [5, 6], [3, 1]])} = ${M([[25, 18], ['?', '?']])}<br>What is the bottom row?`,
      ch: ['77, 67', '67, 77', '77, 61', '51, 67'], a: 0,
      why: 'Row 2 · column 1 = (7)(2) + (9)(5) + (6)(3) = 14 + 45 + 18 = 77. Row 2 · column 2 = (7)(1) + (9)(6) + (6)(1) = 7 + 54 + 6 = 67.' }) },
    { ...am('Matrices', { id: 'mx-p5', min: 1.5, title: 'Size check',
      stem: 'Matrix A is 2 × 3 and matrix B is 3 × 4. Which product exists, and what size is it?',
      ch: ['AB, and it is 2 × 4', 'AB, and it is 3 × 3', 'BA, and it is 3 × 3', 'Neither product exists'], a: 0,
      why: 'AB: columns of A (3) = rows of B (3), so it works, and the answer is rows of A × columns of B = 2 × 4. BA would need 4 = 2, so BA doesn\'t exist.',
      notes: `New question (not in the original slides): the ACT likes asking about size without any arithmetic.` }) },

    { id: 'mx-calc', type: 'content', min: 1.5,
      title: 'Matrices on a TI-84',
      html: `<div class="lv-cols"><div class="lv-card tall"><h3>Any TI-84</h3><p>Press <b>2nd</b>, then <b>x⁻¹</b> (MATRIX). Go to EDIT to type in [A] and [B], then go back to the home screen and type [A]×[B] from the NAMES menu.</p></div>
        <div class="lv-card tall"><h3>TI-84 Plus CE shortcut</h3><p>Press <b>alpha</b>, then <b>zoom</b> (the F3 menu) for a fill-in matrix template.</p>
          <p class="lv-rule" style="font-size:24px">Typing a matrix in can take longer than doing a 2 × 2 by hand. Use the calculator for the big ones.</p></div></div>`,
      notes: `The 2024 slide only showed alpha → zoom, which is the CE shortcut. Older TI-84s (no color screen) use 2nd → x⁻¹.` },

    { id: 'logs', type: 'content', min: 2,
      title: 'Logarithms are exponents in disguise',
      html: `<p class="lv-rule" style="font-size:40px;text-align:center">${LOG('b', 'n')} = x &nbsp; means &nbsp; b<sup>x</sup> = n</p>
        <div class="lv-cols" style="margin-top:10px"><div class="lv-card tall"><h3>Read it as a question</h3><p>${LOG(2, 8)} asks: "2 to what power is 8?" The answer is 3.</p></div>
        <div class="lv-card tall"><h3>On a calculator</h3><p>${LOG('b', 'n')} = log(n) ÷ log(b).<br>For example, ${LOG(2, 8)} = log(8) ÷ log(2) = 3.</p></div></div>`,
      notes: `The calculator trick (change of base) is new; it rescues any log question with an ugly base.` },
    { id: 'log-p1', type: 'set', min: 3,
      title: 'Practice: write each one as a log',
      notes: `Fixed from the 2024 slides: the answer for 8<sup>2/3</sup> = 4 was shown as log<sub>8</sub>(3) = 2/3. It should be log<sub>8</sub>(4) = 2/3.`,
      qs: [
        amq('Logarithms', { stem: `4<sup>3</sup> = 64`, ch: [`${LOG(4, 64)} = 3`, `${LOG(3, 64)} = 4`, `${LOG(64, 4)} = 3`, `${LOG(4, 3)} = 64`], a: 0, why: 'The base stays the base (4), the result goes inside (64), and the exponent is the answer (3).' }),
        amq('Logarithms', { stem: `8<sup>2/3</sup> = 4`, ch: [`${LOG(8, 3)} = ${F(2, 3)}`, `${LOG(8, 4)} = ${F(2, 3)}`, `${LOG(4, 8)} = ${F(2, 3)}`, `${LOG(8, F(2, 3))} = 4`], a: 1, why: `Base 8, result 4, exponent ${F(2, 3)}: ${LOG(8, 4)} = ${F(2, 3)}. Check: the cube root of 8 is 2, and 2² = 4.` }),
        amq('Logarithms', { stem: `125<sup>4/3</sup> = 625`, ch: [`${LOG(625, 125)} = ${F(4, 3)}`, `${LOG(125, F(4, 3))} = 625`, `${LOG(125, 625)} = ${F(4, 3)}`, `${LOG(125, 625)} = ${F(3, 4)}`], a: 2, why: `Base 125, result 625, exponent ${F(4, 3)}. Check: the cube root of 125 is 5, and 5⁴ = 625.` })
      ] },
    { id: 'log-p2', type: 'set', min: 3,
      title: 'Practice: write each one as an exponent',
      qs: [
        amq('Logarithms', { stem: `${LOG(9, 27)} = 1.5`, ch: ['9<sup>1.5</sup> = 27', '27<sup>1.5</sup> = 9', '1.5<sup>9</sup> = 27', '9<sup>27</sup> = 1.5'], a: 0, why: 'Base 9 raised to the answer (1.5) gives what was inside (27). Check: 9<sup>1.5</sup> = (√9)³ = 3³ = 27.' }),
        amq('Logarithms', { stem: `${LOG(10, '0.0001')} = −4`, ch: ['(−4)<sup>10</sup> = 0.0001', '10<sup>−4</sup> = 0.0001', '0.0001<sup>10</sup> = −4', '10<sup>4</sup> = 0.0001'], a: 1, why: '10<sup>−4</sup> = 1 ÷ 10,000 = 0.0001. A negative exponent means "one over".' }),
        amq('Logarithms', { stem: `${LOG(11, 1331)} = 3`, ch: ['3<sup>11</sup> = 1331', '1331<sup>3</sup> = 11', '11<sup>3</sup> = 1331', '11 × 3 = 1331'], a: 2, why: '11 × 11 × 11 = 1,331.' })
      ] },
    { ...am('Logarithms', { id: 'log-p3', min: 1.5, title: 'Solve for x',
      stem: `${LOG(2, 16)} = x`,
      ch: ['2', '4', '8', '32'], a: 1,
      why: 'Rewrite it: 2<sup>x</sup> = 16. Since 2 × 2 × 2 × 2 = 16, x = 4. (8 is 16 ÷ 2, a common slip.)' }) },

    { id: 'arith', type: 'content', min: 2,
      title: 'Arithmetic sequences: add the same amount',
      html: `<div class="lv-cols"><div class="lv-card tall"><p class="lv-rule" style="font-size:36px;text-align:center">a<sub>n</sub> = a<sub>1</sub> + d(n − 1)</p>
          <p>a<sub>n</sub> = the nth term · a<sub>1</sub> = the first term<br>d = the common difference · n = which term</p></div>
        <div class="lv-card tall"><h3>Example: 0, 4, 8, 12, 16, …</h3><p>d = 4 and a<sub>1</sub> = 0. The 10th term:</p>
          <p>a<sub>10</sub> = 0 + 4(10 − 1) = 4(9) = <b>36</b></p></div></div>`,
      notes: `Why n − 1: the first term already counts as one step.` },
    { id: 'geom', type: 'content', min: 2,
      title: 'Geometric sequences: multiply by the same amount',
      html: `<div class="lv-cols"><div class="lv-card tall"><p class="lv-rule" style="font-size:36px;text-align:center">a<sub>n</sub> = a<sub>1</sub> · r<sup>n − 1</sup></p>
          <p>r = the common ratio (what you multiply by each time)</p></div>
        <div class="lv-card tall"><h3>Example: 2, 4, 8, 16, …</h3><p>r = 2 and a<sub>1</sub> = 2. The 5th term:</p>
          <p>a<sub>5</sub> = 2 · 2<sup>4</sup> = 2 · 16 = <b>32</b></p></div></div>`,
      notes: `Test for which kind: subtract neighbors (same? arithmetic) or divide them (same? geometric).` },
    { id: 'seq-p', type: 'set', min: 4,
      title: 'Practice: the 20th term (calculator OK)',
      qs: [
        amq('Sequences', { stem: 'What is the 20th term of 1, 3, 9, 27, 81, …?', ch: ['57', '60', '1,162,261,467', '3,486,784,401'], a: 2, why: 'Geometric: each term is 3 times the last, so r = 3. a<sub>20</sub> = 1 · 3<sup>19</sup> = 1,162,261,467. (3<sup>20</sup> is the off-by-one trap.)' }),
        amq('Sequences', { stem: 'What is the 20th term of 6, 12, 18, 24, …?', ch: ['114', '120', '126', '3,145,728'], a: 1, why: 'Arithmetic: it adds 6 each time. a<sub>20</sub> = 6 + 6(19) = 120.' }),
        amq('Sequences', { stem: 'What is the 20th term of 0, 3, 6, 9, 12, …?', ch: ['54', '57', '60', '63'], a: 1, why: 'Arithmetic: d = 3 and a<sub>1</sub> = 0. a<sub>20</sub> = 0 + 3(19) = 57. 60 forgets the "− 1".' })
      ] },
    { id: 'sum', type: 'content', min: 2,
      title: 'Adding up an arithmetic sequence',
      html: `<div class="lv-cols"><div class="lv-card tall"><p class="lv-rule" style="font-size:36px;text-align:center">S<sub>n</sub> = ${FR('n', 2)}(a<sub>1</sub> + a<sub>n</sub>)</p>
          <p>Half the number of terms, times (first + last).</p></div>
        <div class="lv-card tall"><h3>Sum of the first 6 terms of 0, 4, 8, …</h3><p>a<sub>6</sub> = 0 + 4(5) = 20</p><p>S<sub>6</sub> = ${FR(6, 2)}(0 + 20) = 3(20) = <b>60</b></p>
          <p class="mut" style="font-size:20px">For 6 terms you could just add. For 100 terms, the formula saves minutes.</p></div></div>` },
    { ...am('Sequences', { id: 'sum-p', min: 2, title: 'Try the big one',
      stem: 'What is the sum of the first 100 terms of 0, 4, 8, 12, …?',
      ch: ['9,900', '19,800', '20,000', '39,600'], a: 1,
      why: 'a<sub>100</sub> = 0 + 4(99) = 396. S<sub>100</sub> = 50 × (0 + 396) = 19,800. 20,000 uses 400 as the last term (off by one); 39,600 forgets to halve.',
      notes: `New question: this is exactly why the formula exists.` }) },

    { id: 'exit', type: 'poll', min: 1,
      title: 'Before we finish',
      stem: 'Which topic from today do you want more practice on?',
      ch: ['Matrices', 'Logarithms', 'Sequences', 'I\'m good on all three'], multi: true,
      notes: `Use her answer to pick homework on the ACT Math drills.` }
  ]
};

const actMath2 = {
  id: 'act-math-2',
  exam: 'ACT',
  selfStudy: true,
  title: 'ACT Math 2 · Number types, complex numbers, counting and functions',
  summary: 'Types of numbers, imaginary and complex numbers, permutations vs. combinations (with the TI-84 shortcuts), and plugging into functions, including one function inside another.',
  slides: [
    { id: 'welcome', type: 'title', min: 1,
      title: 'Numbers, counting and functions',
      sub: 'ACT Math lecture 2: types of numbers, complex numbers, permutations and combinations, and function problems.',
      notes: `All four topics are Number & Quantity or Functions questions, which together are about a third of the section.` },

    { id: 'types', type: 'content', min: 3,
      title: 'Types of numbers',
      html: `<div class="lv-cols"><div class="nest"><div><b>Real numbers</b>
            <div><b>Rational</b> <span>−½, 0.125, 51</span><div><b>Integers</b> <span>−3, 0, 51</span><div><b>Whole</b> <span>0, 1, 2, 3</span><div><b>Natural</b> <span>1, 2, 3, 4</span></div></div></div></div>
            <div class="irr"><b>Irrational</b> <span>√2, π</span></div></div></div>
        <div class="lv-card tall" style="font-size:22px"><ul>
          <li><b>Natural:</b> the counting numbers 1, 2, 3, …</li><li><b>Whole:</b> natural numbers plus 0</li>
          <li><b>Integers:</b> whole numbers and their negatives</li>
          <li><b>Rational:</b> any fraction of integers. Its decimal ends (⅛ = 0.125) or repeats (⅓ = 0.333…)</li>
          <li><b>Irrational:</b> a decimal that never ends or repeats, like π or √2</li><li><b>Real:</b> rational and irrational together</li></ul></div></div>`,
      notes: `Each box sits inside the next: every natural number is also whole, an integer, rational and real.` },
    { ...am('Number types', { id: 'types-p1', min: 1.5, title: 'Practice', category: PHM,
      stem: 'Which of these is the definition of an integer? (All of them include 0.)',
      ch: ['Any positive whole number', 'Any positive or negative whole number', 'Any positive number, including fractions', 'Any positive or negative number, including fractions'], a: 1,
      why: 'Integers are the whole numbers and their negatives: …, −2, −1, 0, 1, 2, …. The first choice describes whole numbers; the last describes rational numbers.' }) },
    { ...am('Number types', { id: 'types-p2', min: 1.5, title: 'Practice',
      stem: 'Which two of these are NOT rational numbers: −1076, 5/137, π, √5?',
      ch: ['−1076 and 5/137', '5/137 and π', 'π and √5', '−1076 and √5'], a: 2,
      why: '−1076 is an integer and 5/137 is a fraction of integers, so both are rational. π and √5 have decimals that never end or repeat, so they\'re irrational.',
      notes: `√ of a non-perfect-square is always irrational. √4 = 2 is rational.` }) },

    { id: 'complex', type: 'content', min: 3,
      title: 'Imaginary and complex numbers',
      html: `<div class="lv-cols"><div class="lv-card tall"><h3>The imaginary unit</h3>
          <p class="lv-rule" style="font-size:30px">i = √−1 &nbsp;&nbsp; i² = −1 &nbsp;&nbsp; i³ = −i &nbsp;&nbsp; i⁴ = 1</p>
          <p>Then it repeats every 4 powers: i⁵ = i, i⁶ = −1, …</p>
          <p class="mut" style="font-size:20px">Shortcut: divide the power by 4 and use the remainder. i²⁵: 25 ÷ 4 leaves 1, so i²⁵ = i.</p></div>
        <div class="lv-card tall"><h3>Complex numbers: a + bi</h3><p>a is the real part, b is the imaginary part.</p>
          <p>On the complex plane, the real part goes across and the imaginary part goes up. So 3 − 2i is the point (3, −2), and −1 + 2i is (−1, 2).</p></div></div>`,
      notes: `<b>Fixed from the 2024 slides:</b> they wrote i³ = −√−1. That's true but nobody writes it that way; on the ACT it's −i.` },
    { id: 'complex-math', type: 'content', min: 3,
      title: 'Doing arithmetic with i',
      html: `<div class="lv-cols3" style="grid-template-columns:repeat(3,1fr)">
          <div class="lv-card" style="text-align:left"><h3>Add or subtract</h3><p>Combine real with real, imaginary with imaginary.</p><p>(5 + 7i) − (2 + 2i)<br>= <b>3 + 5i</b></p></div>
          <div class="lv-card" style="text-align:left"><h3>Distribute</h3><p>4i(i + 3) = 4i² + 12i<br>= 4(−1) + 12i<br>= <b>−4 + 12i</b></p></div>
          <div class="lv-card" style="text-align:left"><h3>FOIL</h3><p>(i + 2)(2i + 3)<br>= 2i² + 3i + 4i + 6<br>= −2 + 7i + 6<br>= <b>4 + 7i</b></p></div></div>
        <p class="lv-rule" style="margin-top:14px">The one rule that matters: every i² becomes −1.</p>` },
    { ...am('Complex numbers', { id: 'cx-p1', min: 1.5, title: 'Practice',
      stem: 'What is the product of −2i and (3i + 2)?',
      ch: ['−6', '6 − 4i', '6 + 4i', '−5 − 4i'], a: 1,
      why: '−2i(3i + 2) = −6i² − 4i = −6(−1) − 4i = 6 − 4i.' }) },
    { ...am('Complex numbers', { id: 'cx-p2', min: 1.5, title: 'Practice',
      stem: 'What is the sum of −(i + 5) and (2i − 2)?',
      ch: ['−7 + i', '7 + i', '3 + i', '−3 + i'], a: 0,
      why: 'Distribute the negative first: −i − 5 + 2i − 2 = (−5 − 2) + (−i + 2i) = −7 + i.' }) },
    { ...am('Complex numbers', { id: 'cx-p3', min: 1.5, title: 'Practice',
      stem: 'What is (i − 2)(i − 3)?',
      ch: ['5 − 5i', '5 − 4i', '7 − 5i', '5 + i'], a: 0,
      why: 'FOIL: i² − 3i − 2i + 6 = −1 − 5i + 6 = 5 − 5i. 7 − 5i treats i² as +1.' }) },
    { id: 'cx-pow', type: 'set', min: 2,
      title: 'Practice: powers of i',
      qs: ['2', '3', '4', '25'].map((p, k) => amq('Complex numbers', { stem: `What is i<sup>${p}</sup>?`, ch: ['1', '−1', 'i', '−i'], a: [1, 3, 0, 2][k],
        why: ['i² = −1 by definition.', 'i³ = i² · i = −1 · i = −i.', 'i⁴ = i² · i² = (−1)(−1) = 1.', '25 ÷ 4 = 6 remainder 1, so i²⁵ is the same as i¹ = i.'][k] })) },

    { id: 'perm', type: 'content', min: 2,
      title: 'Permutations: order matters',
      html: `<div class="lv-cols"><div class="lv-card tall"><p class="lv-rule" style="font-size:36px;text-align:center"><sub>n</sub>P<sub>r</sub> = ${FR('n!', '(n − r)!')}</p>
          <p>n = how many there are to choose from<br>r = how many you pick</p></div>
        <div class="lv-card tall"><h3>Use it when…</h3><p>…the picks have different roles: 1st/2nd/3rd place, president/VP, a seating order, a password.</p>
          <p class="mut" style="font-size:20px">n! ("n factorial") = n × (n − 1) × … × 1. So 4! = 24.</p></div></div>` },
    { ...am('Counting', { id: 'perm-p', min: 2, title: 'Practice (calculator OK)', category: PHM,
      stem: '10 runners are in a race. Medals go to 1st, 2nd and 3rd place. How many different ways can the medals be awarded?',
      ch: ['30', '120', '720', '1,000'], a: 2,
      why: 'Order matters (gold ≠ silver), so it\'s a permutation: <sub>10</sub>P<sub>3</sub> = 10 × 9 × 8 = 720. 120 is the combination (order ignored); 1,000 lets the same runner win twice.' }) },
    { id: 'comb', type: 'content', min: 2,
      title: 'Combinations: order doesn\'t matter',
      html: `<div class="lv-cols"><div class="lv-card tall"><p class="lv-rule" style="font-size:36px;text-align:center"><sub>n</sub>C<sub>r</sub> = ${FR('n!', 'r!(n − r)!')}</p>
          <p>Same as a permutation, divided by r! to remove the duplicate orders.</p></div>
        <div class="lv-card tall"><h3>Use it when…</h3><p>…you're just picking a group: a committee, a team, toppings, which students get a sticker.</p>
          <p class="lv-rule" style="font-size:22px">Ask: if I swap two picks, is it a different outcome? Yes → permutation. No → combination.</p></div></div>` },
    { ...am('Counting', { id: 'comb-p', min: 2, title: 'Practice (calculator OK)',
      stem: 'A teacher has 5 identical stickers and 8 students. Each student can get at most one sticker. How many different groups of students could get the stickers?',
      ch: ['13', '40', '56', '6,720'], a: 2,
      why: 'Identical stickers, so order doesn\'t matter: <sub>8</sub>C<sub>5</sub> = 8! ÷ (5! · 3!) = 56. 6,720 is <sub>8</sub>P<sub>5</sub>, which would count different orders of the same group.',
      notes: `The 2024 slide didn't say the stickers are identical or one per student; without that, the answer isn't 56. Added both so the question has one answer.` }) },
    { ...am('Counting', { id: 'pc-p', min: 2, title: 'Which one is it?',
      stem: 'A coach picks 4 of her 9 swimmers for a relay team, and the swim order doesn\'t matter yet. How many different teams are possible?',
      ch: ['36', '126', '252', '3,024'], a: 1,
      why: 'Just a group, so a combination: <sub>9</sub>C<sub>4</sub> = 126. 3,024 is <sub>9</sub>P<sub>4</sub>, which would be right only if the swim order mattered.',
      notes: `New question: the real ACT skill is deciding which formula, not computing it.` }) },
    { id: 'calc', type: 'content', min: 2,
      title: 'nPr, nCr and ! on a TI-84',
      html: `<div class="lv-cols"><div class="lv-card tall"><h3>Steps</h3><ol><li>Press <b>math</b>.</li><li>Arrow right to <b>PROB</b>.</li>
          <li>Pick <b>2: nPr</b>, <b>3: nCr</b>, or <b>4: !</b></li></ol></div>
        <div class="lv-card tall"><h3>Typing it in</h3><p><b>TI-84 Plus CE:</b> it shows two boxes; put n on the left, r on the right, then enter.</p>
          <p><b>Older TI-84:</b> type n first, then nPr or nCr, then r: <b>10 nPr 3</b>, enter → 720.</p>
          <p>For 4!: type 4, then pick ! from the same menu.</p></div></div>`,
      notes: `The 2024 slide only showed the CE's two-box template; older TI-84s use the n nPr r order.` },

    { id: 'fn', type: 'content', min: 2,
      title: 'Function problems with a missing constant',
      html: `<p class="lv-rule" style="font-size:34px;text-align:center">f(x) = ax² + 32 &nbsp;&nbsp; If f(2) = 44, what is f(3)?</p>
        <div class="lv-cols" style="margin-top:12px"><div class="lv-card tall"><h3>Step 1: find a</h3><p>Plug in the pair you're given:<br>44 = a(2²) + 32<br>12 = 4a, so a = 3</p></div>
        <div class="lv-card tall"><h3>Step 2: answer the question</h3><p>Now f(x) = 3x² + 32, so<br>f(3) = 3(9) + 32 = <b>59</b></p></div></div>`,
      notes: `The pattern: one given input/output pair unlocks the constant; then it's just plugging in.` },
    { ...am('Functions', { id: 'fn-p1', min: 2, title: 'Practice',
      stem: 'f(x) = ax² − 5, and f(3) = 31. What is f(−2)?',
      ch: ['−13', '11', '13', '21'], a: 1,
      why: '31 = 9a − 5, so 9a = 36 and a = 4. f(−2) = 4(4) − 5 = 11. (−2)² is +4; −13 comes from squaring wrong.',
      notes: `New question in the same pattern as the example, with a negative input to catch sign slips.` }) },
    { id: 'fn2', type: 'content', min: 2,
      title: 'One function inside another',
      html: `<p class="lv-rule" style="font-size:32px;text-align:center">f(x) = ${FR(3, 4)}x + 12 &nbsp;&nbsp; g(x) = x² − 3 &nbsp;&nbsp; What is f(1 + g(3))?</p>
        <div class="lv-cols3" style="grid-template-columns:repeat(3,1fr);margin-top:12px">
          <div class="lv-card" style="text-align:left"><h3>1. Inside first</h3><p>g(3) = 9 − 3 = 6</p></div>
          <div class="lv-card" style="text-align:left"><h3>2. Finish the inside</h3><p>1 + g(3) = 1 + 6 = 7</p></div>
          <div class="lv-card" style="text-align:left"><h3>3. Then f</h3><p>f(7) = ${FR(21, 4)} + 12 = <b>17.25</b></p></div></div>`,
      notes: `Work from the inside out, like parentheses in order of operations.` },
    { ...am('Functions', { id: 'fn-p2', min: 2, title: 'Practice',
      stem: `f(x) = 2x − 1 and g(x) = x² + 1. What is g(f(3))?`,
      ch: ['19', '20', '26', '50'], a: 2,
      why: 'Inside first: f(3) = 2(3) − 1 = 5. Then g(5) = 25 + 1 = 26. 19 is f(g(3)) = f(10), the order mix-up.',
      notes: `New question: swapping the order is the classic trap.` }) },

    { id: 'exit', type: 'poll', min: 1,
      title: 'Before we finish',
      stem: 'Which topic from today do you want more practice on?',
      ch: ['Types of numbers', 'Complex numbers', 'Permutations and combinations', 'Functions'], multi: true }
  ]
};

window.LESSONS = Object.assign(window.LESSONS || {}, { [ssat1.id]: ssat1, [ssat2.id]: ssat2, [ssat3.id]: ssat3, [ssat4.id]: ssat4, [ssat5.id]: ssat5, [ssat6.id]: ssat6, [ssat7.id]: ssat7, [actMath1.id]: actMath1, [actMath2.id]: actMath2 });
})();
