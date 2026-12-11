// SSAT Upper Level diagnostic: original questions written in SSAT style (not official SSAT items).
// Each question: p = passage key, stem, ch = five choices, a = index of the answer, cat = category, topic = skill,
// why = explanation shown after the test ({0}…{4} print as the choice letters).
(() => {
const F = (a, b) => `<span class="fr"><sup>${a}</sup>⁄<sub>${b}</sub></span>`;
const W = w => `<span class="vword">${w}</span>`;
const NUM = 'Number & operations', ALG = 'Algebra', GEO = 'Geometry & measurement', DAT = 'Data & probability';
const SYN = 'Synonyms', AN = 'Analogies', RC = 'Reading comprehension';
const syn = 'Choose the word or phrase closest in meaning to the word in capital letters.';
const pair = 'Choose the pair related in the same way.';
const fill = 'Choose the word that completes the analogy.';

const SEA = `<h4>The Lowest Lake on Earth</h4>
<p><b class="pn">1</b>The Dead Sea, which lies between Jordan to the east and Israel and the West Bank to the west, is not really a sea at all. It is a lake, and an unusual one. Its shore sits about 430 meters below sea level, lower than any other land on Earth's surface.</p>
<p><b class="pn">2</b>Its most famous feature is its saltiness. Ocean water is about 3.5 percent salt; the water of the Dead Sea is nearly ten times saltier. The reason has to do with where the water goes. The Jordan River and several smaller streams flow into the lake, carrying minerals dissolved from the surrounding rock. But no river flows out. The only way water leaves is by evaporating under the desert sun, and when water evaporates, the salt stays behind. Over thousands of years, the salt has built up.</p>
<p><b class="pn">3</b>All that salt makes the water dense, so dense that a person can lie back and float without any effort, as if resting in a hammock. The same saltiness, however, means that almost nothing lives in it except a few kinds of hardy microbes, which is how the lake earned its name.</p>
<p><b class="pn">4</b>Today the Dead Sea faces a new problem: it is shrinking. Much of the water that once flowed down the Jordan River is now taken for farms and cities before it reaches the lake, and the water level has been dropping by about a meter a year. Scientists and governments in the region continue to debate how, or whether, the lake can be saved.</p>`;

const NAME = `<h4>Adeola</h4>
<p><b class="pn">1</b>On the first day of seventh grade, Ms. Barrett read the attendance list aloud, and when she reached my name, she paused. "Ah-dee-OH-la?" she tried. A few kids laughed.</p>
<p><b class="pn">2</b>"It's Ah-DAY-oh-lah," I said, but quietly, and she had already moved on to the next name.</p>
<p><b class="pn">3</b>For a week, I answered to the wrong name. It seemed easier than correcting a teacher twice. My mother noticed before I said a word about it. "You're answering to someone else," she said at dinner, after I imitated the way Ms. Barrett called on me. I hadn't even realized I was doing it.</p>
<p><b class="pn">4</b>"Your grandmother chose that name," she said. "It means 'crown of wealth.' It is worth thirty seconds of awkwardness."</p>
<p><b class="pn">5</b>The next morning I stayed after the bell. My heart was pounding so hard I was sure Ms. Barrett could hear it. "My name is Adeola," I said. "Ah-DAY-oh-lah. It's Yoruba."</p>
<p><b class="pn">6</b>She repeated it twice, slowly, the way you might carry a bowl filled to the brim. Then she wrote it at the top of her seating chart in pencil, with a small mark over the second syllable.</p>
<p><b class="pn">7</b>"Thank you for telling me," she said. "I would rather get it right than get it fast."</p>
<p><b class="pn">8</b>That afternoon, when she called on me, she said my name exactly right. Nobody laughed. Nobody even noticed, which was, I realized, exactly the point.</p>`;

window.TEST = {
  id: 'ssat-diag-1', exam: 'SSAT', title: 'SSAT Diagnostic',
  rules: [
    'Three timed sections in Upper Level SSAT style: Quantitative, Verbal, and Reading.',
    'Answers stay hidden until the end, like test day. Flag anything you want to revisit before finishing a section.',
    'No calculator. Scratch paper is fine.',
    'Like the real SSAT, the raw score gives 1 point for a right answer, takes off ¼ point for a wrong one, and counts 0 for a blank. Guess only if you can rule out at least one choice.',
    'At the end you get a skill-by-skill breakdown and an explanation for every question.'
  ],
  sections: [
  { name: 'Quantitative', minutes: 19, pace: 'about 72 seconds each, the real SSAT pace', note: 'No calculator. Five answer choices each.', qs: [
    { stem: 'What is the value of 6 + 4 × 3<sup>2</sup> − 10 ÷ 2?', ch: ['25', '37', '40', '45', '85'], a: 1, cat: NUM, topic: 'Number sense',
      why: 'Exponent first (3² = 9), then 4 × 9 = 36 and 10 ÷ 2 = 5. So 6 + 36 − 5 = 37. {4} adds 6 + 4 before multiplying.' },
    { stem: 'Which of the following is a prime number?', ch: ['51', '57', '87', '91', '61'], a: 4, cat: NUM, topic: 'Number sense',
      why: '51 = 3 × 17, 57 = 3 × 19, 87 = 3 × 29 and 91 = 7 × 13. Only 61 has no factors besides 1 and itself. Digit sums divisible by 3 flag the first three fast.' },
    { stem: 'What is the value of −3 − (−8) + 2 × (−4)?', ch: ['−19', '−13', '−3', '3', '13'], a: 2, cat: NUM, topic: 'Number sense',
      why: 'Multiply first: 2 × (−4) = −8. Then −3 + 8 − 8 = −3. Subtracting a negative adds.' },
    { stem: `What is ${F(3, 4)} of ${F(2, 3)} of 48?`, ch: ['24', '12', '18', '32', '36'], a: 0, cat: NUM, topic: 'Fractions & percents',
      why: '2/3 of 48 is 32, and 3/4 of 32 is 24. Or multiply the fractions first: 3/4 × 2/3 = 1/2, and half of 48 is 24. {3} stops after the first step.' },
    { stem: 'Which fraction is equal to 0.125?', ch: [F(1, 4), F(1, 8), F(1, 80), F(12, 5), F(5, 4)], a: 1, cat: NUM, topic: 'Fractions & percents',
      why: '0.125 = 125/1000 = 1/8. Worth memorizing: 1/8 = 0.125, 3/8 = 0.375, 5/8 = 0.625.' },
    { stem: 'A $60 game goes up in price by 20%, and later the new price goes down by 20%. What is the final price?', ch: ['$48.00', '$57.60', '$60.00', '$62.40', '$72.00'], a: 1, cat: NUM, topic: 'Fractions & percents',
      why: '$60 × 1.2 = $72, then $72 × 0.8 = $57.60. The 20% decrease is taken from a bigger number, so the price doesn\'t return to $60, which makes {2} the trap.' },
    { stem: 'If 5 − 2<i>x</i> = 17, what is the value of <i>x</i>?', ch: ['−11', '−8', '−6', '6', '11'], a: 2, cat: ALG, topic: 'Algebra',
      why: 'Subtract 5: −2x = 12. Divide by −2: x = −6. {3} loses the negative sign.' },
    { stem: 'If 3<i>n</i> + 4 = 19, what is the value of 6<i>n</i> − 1?', ch: ['29', '9', '14', '30', '37'], a: 0, cat: ALG, topic: 'Algebra',
      why: 'n = 5, so 6n − 1 = 30 − 1 = 29. {3} forgets the −1. Answer the question asked, not just "what is n."' },
    { stem: 'Ana is 4 years older than twice Ben\'s age. If Ana is 22, how old is Ben?', ch: ['7', '9', '11', '13', '18'], a: 1, cat: ALG, topic: 'Algebra',
      why: '2b + 4 = 22, so 2b = 18 and b = 9. Check: twice 9 is 18, plus 4 is 22. {4} is 2b, not b.' },
    { stem: 'The angles of a triangle are in the ratio 2 : 3 : 4. What is the measure of the largest angle?', ch: ['40°', '60°', '80°', '90°', '100°'], a: 2, cat: GEO, topic: 'Geometry',
      why: '2 + 3 + 4 = 9 parts sharing 180°, so each part is 20°. The largest is 4 × 20° = 80°.' },
    { stem: 'A rectangle is 12 inches long and 5 inches wide. How long is its diagonal?', ch: ['7 in.', '13 in.', '17 in.', '30 in.', '60 in.'], a: 1, cat: GEO, topic: 'Geometry',
      why: 'The diagonal is the hypotenuse of a right triangle with legs 5 and 12: √(25 + 144) = √169 = 13. {4} is the area.' },
    { stem: 'What is the area of a circle with a diameter of 10?', ch: ['5π', '10π', '20π', '25π', '100π'], a: 3, cat: GEO, topic: 'Geometry',
      why: 'The radius is 5, so the area is π(5²) = 25π. {4} squares the diameter instead of the radius; {1} is the circumference.' },
    { stem: 'How many cubes with 2-inch edges fit inside a box that is 6 inches long, 4 inches wide, and 4 inches tall?', ch: ['8', '12', '24', '48', '96'], a: 1, cat: GEO, topic: 'Geometry',
      why: '3 cubes fit along the length, 2 along the width and 2 up the height: 3 × 2 × 2 = 12. Or divide volumes: 96 ÷ 8 = 12.' },
    { stem: 'The average of four numbers is 15. When a fifth number is added, the average of all five becomes 16. What is the fifth number?', ch: ['16', '17', '18', '20', '31'], a: 3, cat: DAT, topic: 'Data & word problems',
      why: 'The four numbers total 60. Five numbers averaging 16 total 80. The fifth number is 80 − 60 = 20.' },
    { stem: 'Two fair coins are flipped. What is the probability of getting exactly one head?', ch: [F(1, 4), F(1, 3), F(1, 2), F(2, 3), F(3, 4)], a: 2, cat: DAT, topic: 'Data & word problems',
      why: 'The four equally likely results are HH, HT, TH, TT. Two of them have exactly one head: 2/4 = 1/2. {1} treats "one head" as one of only three outcomes.' },
    { stem: 'A car uses 3 gallons of gas to travel 84 miles. At that rate, how many gallons does it need to travel 140 miles?', ch: ['4', '4.5', '5', '5.5', '6'], a: 2, cat: DAT, topic: 'Data & word problems',
      why: '84 ÷ 3 = 28 miles per gallon, and 140 ÷ 28 = 5 gallons.' }
  ] },
  { name: 'Verbal', minutes: 10, pace: 'about 30 seconds each, the real SSAT pace', note: 'Ten synonyms, then ten analogies. Move fast: the real verbal section gives you about 30 seconds a question.', qs: [
    { ctx: W('INSCRIBE'), stem: syn, ch: ['engrave', 'enroll', 'delete', 'inspect', 'prescribe'], a: 0, cat: SYN, topic: 'Synonyms: roots',
      why: 'in + scribe (write): write or carve into a surface. {4} shares the root but means ordering medicine.' },
    { ctx: W('MALEVOLENT'), stem: syn, ch: ['well-meaning', 'evil-minded', 'unhealthy', 'unlucky', 'unwilling'], a: 1, cat: SYN, topic: 'Synonyms: roots',
      why: 'mal (bad) + vol (wish): wishing harm. {0} is its opposite, benevolent.' },
    { ctx: W('OMNIPOTENT'), stem: syn, ch: ['all-knowing', 'found everywhere', 'all-powerful', 'very hungry', 'important'], a: 2, cat: SYN, topic: 'Synonyms: roots',
      why: 'omni (all) + potent (powerful). {0} is omniscient and {1} is omnipresent: same prefix, different root.' },
    { ctx: W('RETROSPECT'), stem: syn, ch: ['looking back', 'inspection', 'respect', 'prediction', 'regret'], a: 0, cat: SYN, topic: 'Synonyms: roots',
      why: 'retro (backward) + spect (look). {3} looks forward instead.' },
    { ctx: W('CONTRADICT'), stem: syn, ch: ['agree', 'dispute', 'dictate', 'shrink', 'repeat'], a: 1, cat: SYN, topic: 'Synonyms: roots',
      why: 'contra (against) + dict (say): say the opposite of, dispute. {2} shares only the root.' },
    { ctx: W('AUDACIOUS'), stem: syn, ch: ['loud', 'bold', 'careful', 'fragrant', 'lazy'], a: 1, cat: SYN, topic: 'Synonyms: vocabulary',
      why: 'Audacious means daringly bold. {0} is the trap: it sounds like audio but has nothing to do with sound.' },
    { ctx: W('REVERE'), stem: syn, ch: ['dream', 'return', 'honor', 'fear', 'reverse'], a: 2, cat: SYN, topic: 'Synonyms: vocabulary',
      why: 'To revere someone is to respect them deeply. {0} plays on "reverie."' },
    { ctx: W('TENACIOUS'), stem: syn, ch: ['persistent', 'tense', 'tender', 'weak', 'careless'], a: 0, cat: SYN, topic: 'Synonyms: vocabulary',
      why: 'A tenacious person holds on and doesn\'t give up. {1} and {2} only look alike.' },
    { ctx: W('ELATED'), stem: syn, ch: ['late', 'tired', 'overjoyed', 'raised', 'nervous'], a: 2, cat: SYN, topic: 'Synonyms: vocabulary',
      why: 'Elated means extremely happy. {0} hides inside the word but isn\'t its meaning.' },
    { ctx: W('FUTILE'), stem: syn, ch: ['useless', 'futuristic', 'fertile', 'violent', 'silly'], a: 0, cat: SYN, topic: 'Synonyms: vocabulary',
      why: 'A futile effort can\'t succeed: useless, pointless.' },
    { ctx: '<p>Branch is to tree as</p>', stem: pair, ch: ['finger is to hand', 'bird is to nest', 'leaf is to green', 'root is to ground', 'forest is to wood'], a: 0, cat: AN, topic: 'Analogy: part & whole',
      why: 'A branch is part of a tree; a finger is part of a hand. {4} is reversed and loose.' },
    { ctx: '<p>Keyboard is to type as</p>', stem: pair, ch: ['computer is to screen', 'oven is to bake', 'chef is to food', 'letter is to word', 'paper is to fold'], a: 1, cat: AN, topic: 'Analogy: function & use',
      why: 'A keyboard is used to type; an oven is used to bake. {0} pairs two parts of a machine.' },
    { ctx: '<p>Chilly is to frigid as</p>', stem: pair, ch: ['hot is to cold', 'frigid is to ice', 'damp is to drenched', 'wet is to water', 'dry is to desert'], a: 2, cat: AN, topic: 'Analogy: degree',
      why: 'Frigid is an extreme degree of chilly; drenched is an extreme degree of damp. {0} is opposites.' },
    { ctx: '<p>Hammer is to tool as</p>', stem: pair, ch: ['nail is to wood', 'drum is to beat', 'piano is to key', 'violin is to instrument', 'music is to song'], a: 3, cat: AN, topic: 'Analogy: category & type',
      why: 'A hammer is a kind of tool; a violin is a kind of instrument. {2} is whole to part.' },
    { ctx: '<p>Timid is to courage as</p>', stem: pair, ch: ['brave is to hero', 'angry is to temper', 'bold is to daring', 'smart is to brain', 'clumsy is to grace'], a: 4, cat: AN, topic: 'Analogy: opposites & lack',
      why: 'A timid person lacks courage; a clumsy person lacks grace. {2} pairs two words that mean almost the same thing.' },
    { ctx: '<p>Chapter is to book as verse is to</p>', stem: fill, ch: ['rhyme', 'poem', 'word', 'author', 'library'], a: 1, cat: AN, topic: 'Analogy: part & whole',
      why: 'A chapter is a section of a book; a verse is a section of a poem (or song).' },
    { ctx: '<p>Umbrella is to rain as sunscreen is to</p>', stem: fill, ch: ['beach', 'lotion', 'summer', 'sunburn', 'skin'], a: 3, cat: AN, topic: 'Analogy: function & use',
      why: 'An umbrella protects you from rain; sunscreen protects you from sunburn. It goes on your skin, but it protects against sunburn.' },
    { ctx: '<p>Glance is to stare as nibble is to</p>', stem: fill, ch: ['devour', 'bite', 'chew', 'taste', 'snack'], a: 0, cat: AN, topic: 'Analogy: degree',
      why: 'A glance is a quick look and a stare a long, intense one; a nibble is a tiny bite and devouring is eating hungrily.' },
    { ctx: '<p>Mercury is to planet as sparrow is to</p>', stem: fill, ch: ['sky', 'bird', 'nest', 'feather', 'wing'], a: 1, cat: AN, topic: 'Analogy: category & type',
      why: 'Mercury is a kind of planet; a sparrow is a kind of bird.' },
    { ctx: '<p>Bald is to hair as silent is to</p>', stem: fill, ch: ['quiet', 'library', 'sound', 'mouth', 'music'], a: 2, cat: AN, topic: 'Analogy: opposites & lack',
      why: 'Bald means without hair; silent means without sound. {0} is a synonym of silent.' }
  ] },
  { name: 'Reading', minutes: 12, pace: 'about a minute each, the real SSAT pace', note: 'Two passages, six questions each. Look back at the passage as much as you like.', passages: { SEA, NAME }, qs: [
    { p: 'SEA', stem: 'The passage is mainly about', ch: ['how to float in salt water', 'why the Dead Sea is so salty and the challenges it faces', 'the history of the Jordan River', 'the microbes that live in salt lakes', 'how deserts form'], a: 1, cat: RC, topic: 'Main idea',
      why: 'The passage explains the lake\'s location, why it is salty, what that saltiness does, and that it is shrinking. {0} and {3} are single details.' },
    { p: 'SEA', stem: 'According to the passage, the Dead Sea is so salty because', ch: ['the desert rocks around it are made of salt', 'ocean water flows into it', 'water leaves only by evaporating, which leaves the salt behind', 'people add salt to it for farming', 'microbes produce salt'], a: 2, cat: RC, topic: 'Details & inference',
      why: 'Paragraph 2: "no river flows out," and "when water evaporates, the salt stays behind."' },
    { p: 'SEA', stem: 'Based on the passage, if a large river flowed out of the Dead Sea, the lake would most likely', ch: ['become even saltier', 'dry up completely within a year', 'be less salty than it is now', 'become an ocean', 'stop receiving water from the Jordan River'], a: 2, cat: RC, topic: 'Details & inference',
      why: 'The salt builds up because water can leave only by evaporating. Water flowing out would carry salt with it, so the lake would not get as salty.' },
    { p: 'SEA', stem: 'In paragraph 3, the word "hardy" most nearly means', ch: ['difficult', 'brave', 'able to survive harsh conditions', 'very large', 'hard to see'], a: 2, cat: RC, topic: 'Vocabulary & tone',
      why: 'Only "hardy" microbes survive water that is far too salty for nearly everything else, so the word means tough enough to survive.' },
    { p: 'SEA', stem: 'The phrase "as if resting in a hammock" (paragraph 3) is used mainly to', ch: ['help the reader picture how easily a person floats', 'suggest that people sleep on the lake', 'explain why nothing lives in the lake', 'describe the trees along the shore', 'warn swimmers about danger'], a: 0, cat: RC, topic: 'Vocabulary & tone',
      why: 'The comparison makes "float without any effort" concrete: you lie back and the water holds you up.' },
    { p: 'SEA', stem: 'According to the passage, the Dead Sea is shrinking mainly because', ch: ['the climate has become rainier', 'water from the Jordan River is used before it reaches the lake', 'salt is being mined from the lake', 'too many tourists swim in it', 'the lake is draining into the ocean'], a: 1, cat: RC, topic: 'Details & inference',
      why: 'Paragraph 4: water "is now taken for farms and cities before it reaches the lake."' },
    { p: 'NAME', stem: 'Which best states the main idea of the passage?', ch: ['A teacher learns to take attendance faster.', 'A student\'s classmates laugh at her on the first day of school.', 'A student finds the courage to ask that her name be said correctly.', 'A mother and daughter disagree about school.', 'A student decides to change her name.'], a: 2, cat: RC, topic: 'Main idea',
      why: 'The story builds to the morning Adeola corrects her teacher and what follows. {1} happens, but only at the start.' },
    { p: 'NAME', stem: 'The narrator answered to the wrong name for a week mainly because', ch: ['she did not like her real name', 'correcting the teacher again felt harder than going along with it', 'her mother told her not to make a fuss', 'she wanted to make her classmates laugh', 'she was absent the first day'], a: 1, cat: RC, topic: 'Details & inference',
      why: 'Paragraph 3: "It seemed easier than correcting a teacher twice." {2} is the opposite of what her mother said.' },
    { p: 'NAME', stem: 'Which person chose the narrator\'s name?', ch: ['her mother', 'her father', 'Ms. Barrett', 'her grandmother', 'the narrator herself'], a: 3, cat: RC, topic: 'Details & inference',
      why: 'Paragraph 4: "Your grandmother chose that name."' },
    { p: 'NAME', stem: 'The comparison in paragraph 6, "the way you might carry a bowl filled to the brim," suggests that Ms. Barrett said the name', ch: ['impatiently', 'with great care', 'loudly', 'jokingly', 'as a question'], a: 1, cat: RC, topic: 'Vocabulary & tone',
      why: 'You carry a full bowl slowly so nothing spills. The teacher handles the name just as carefully.' },
    { p: 'NAME', stem: 'Ms. Barrett\'s response in paragraph 7 shows that she is', ch: ['annoyed at being corrected', 'embarrassed and defensive', 'grateful and respectful', 'confused about the name', 'in a hurry to leave'], a: 2, cat: RC, topic: 'Vocabulary & tone',
      why: '"Thank you for telling me" and "I would rather get it right than get it fast" show gratitude and respect.' },
    { p: 'NAME', stem: 'In the last paragraph, the narrator realizes that "exactly the point" was', ch: ['to make her classmates notice her', 'for her name to be said correctly without anyone treating it as a big deal', 'to get a better grade', 'to prove her teacher wrong', 'to become the teacher\'s favorite student'], a: 1, cat: RC, topic: 'Details & inference',
      why: 'Once her name is said right, "nobody even noticed." The goal was for her real name to feel ordinary, not special.' }
  ] }
  ]
};
})();
