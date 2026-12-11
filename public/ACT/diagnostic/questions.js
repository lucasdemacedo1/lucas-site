// ACT diagnostic: original questions written in ACT style (not official ACT items).
// Each question: p = passage key, u = underline/marker label to highlight, stem, ch = choices, a = index of the answer,
// cat = ACT reporting category, topic = skill shown on the progress page, why = explanation shown after the test.
(() => {
const U = (n, t) => `<span class="ul" data-u="${n}"><u>${t}</u><sup>${n}</sup></span>`;
const S = n => `<b class="sn">[${n}]</b>`;
const PT = (l, n) => `<span class="ul" data-u="${n}"><b class="pt">${l}</b></span>`;
const NC = 'NO CHANGE';
const POW = 'Production of Writing', KLA = 'Knowledge of Language', CSE = 'Conventions of Standard English';
const PHM = 'Preparing for Higher Math', IES = 'Integrating Essential Skills';
const KID = 'Key Ideas and Details', CS = 'Craft and Structure', IKI = 'Integration of Knowledge and Ideas';
const under = n => `Which choice is best for underlined portion ${n}?`;

const LOG = `<h4>Passage I: The Logbooks of Gull Rock</h4>
<p><b class="pn">1</b>For almost a century, the keepers of the Gull Rock Lighthouse kept the same kind of record: a tall green ledger with a cloth spine. Every evening, the keeper on duty wrote down the weather, the ships that passed, and the condition of the lamp. When the light was automated in 1961, the last keeper packed forty-one ledgers into wooden crates and sent them to the town library. The crates sat in the basement for sixty ${U(1, 'years, nobody')} opened them.</p>
<p><b class="pn">2</b>${S(1)} In 2024, a retired history teacher named Rosa Delgado heard about the crates and ${U(2, 'volunteered to offer her assistance and help.')} ${S(2)} The work was slow at first. ${S(3)} The handwriting in the oldest ledgers ${U(3, 'have faded')} to a pale brown. ${S(4)} ${U(4, 'In contrast,')} on her first day she transcribed only two pages. ${PT('5', 5)}</p>
<p><b class="pn">3</b>What she found was worth the effort. The ${U(6, 'keepers notes')} recorded far more than the weather. One keeper described a pod of whales that followed a fishing boat into the harbor. Another wrote about rowing out in a storm to rescue two boys whose sailboat had flipped. ${PT('A', 7)}</p>
<p><b class="pn">4</b>Scanning every page and typing each entry into a database, ${U(8, 'the project took two years.')} By the end of 2025, the team ${U(9, 'scans')} all forty-one ledgers. The database is now online, and it has already found an ${U(10, 'audience;')} marine biologists studying whale migration, historians tracing the town's fishing fleet, and families searching for a great-grandfather's name. The ledgers, Delgado says, capture the daily life that official records ${U(11, 'skipped over.')}</p>`;

const RADIO = `<h4>Passage II: Station WKRS</h4>
<p><b class="pn">1</b>Every weekday at 7:15 a.m., before the first bell rings, three students at Kessler High School switch on a microphone in a converted supply closet. WKRS, the school's radio station, ${U(13, 'broadcast')} to the whole town on a signal that reaches ${U(14, 'as far as four miles away in distance.')}</p>
<p><b class="pn">2</b>The station began in 1979 as a weekend club with one borrowed transmitter. ${U(15, 'As a result,')} it runs eighteen hours a day. The students, ${U(16, 'who choose all the music themselves')} also write and read the local news. A faculty adviser reviews each script before it ${U(17, 'airs. The students')} make every other decision.</p>
<p><b class="pn">3</b>Last winter, when an ice storm knocked out power across the county, WKRS stayed on the air with a backup generator. ${U(18, 'For two days, students read school closures, shelter locations, and road conditions every fifteen minutes.')} Callers told the station that the broadcasts ${U(19, 'were, like, a total lifesaver.')} The county later ${U(20, 'acknowledged')} the students' work with a public service award.</p>
<p><b class="pn">4</b>The station keeps ${U(21, 'their')} old recordings in an archive that fills two filing cabinets. Students who join the station ${U(22, 'as freshmen, often')} stay all four years, and many go on to study journalism. ${U(24, 'Some of them have even won awards in college.')}</p>`;

const PIANO = `<h4>Passage I: Literary Narrative</h4>
<p><b class="pn">1</b>My uncle Felipe tuned pianos for forty years, and for most of that time he refused to take an apprentice. "People think it is about the ear," he told my mother when she asked if I could ride along with him that summer. "It is about patience. Boys have ears. They do not have patience." My mother, who had raised me, did not argue with the second part. She simply packed me a lunch and put me in his truck.</p>
<p><b class="pn">2</b>For the first two weeks, I was not allowed to touch a single key. I carried his leather case from the truck to whatever living room or church hall we were visiting, and then I sat on a folding chair and watched. Felipe worked with his eyes half closed. He would strike a note, listen, turn a pin a fraction of an inch with his tuning hammer, and strike the note again. To me, the two sounds were identical. To him, they clearly were not, because he would frown, or nod, or turn the pin again.</p>
<p><b class="pn">3</b>"What are you listening for?" I finally asked on the third Monday.</p>
<p><b class="pn">4</b>He handed me the hammer instead of answering. The piano belonged to an elderly woman named Mrs. Okafor, who had told us that her late husband played it every evening for thirty years. Felipe pressed two keys together and told me to listen for the "beat," a slow wobble in the sound, like a ripple moving across a pond. I heard nothing but two notes. He pressed them again. Then, somewhere underneath them, I caught it: a faint pulse, as steady as breathing.</p>
<p><b class="pn">5</b>"Now make it slower," he said.</p>
<p><b class="pn">6</b>It took me twenty minutes to tune that one string. My arm ached from holding the hammer still, and twice I turned the pin too far and had to start over. Felipe did not help. He sat in my folding chair and ate one of the sandwiches my mother had packed for me.</p>
<p><b class="pn">7</b>When I finished, Mrs. Okafor came in from the kitchen and asked if she could play something. She played a hymn, slowly, with her eyes closed the way Felipe's were when he worked. Halfway through, she stopped and pressed one key again and again: my key, the one I had tuned. Then she looked at me and smiled.</p>
<p><b class="pn">8</b>In the truck afterward, Felipe said nothing for a long time. Then, as we pulled into my mother's driveway, he said, "Tomorrow you can carry the case and the hammer." I understood that this was the highest praise I was ever likely to get from him, and I was right.</p>`;

const TREES = `<h4>Passage II: Natural Science (paired passages)</h4>
<p><i>Passage A is adapted from an essay by a researcher who studies urban heat. Passage B is adapted from an essay by a city planner.</i></p>
<h4>Passage A</h4>
<p><b class="pn">1</b>On a July afternoon in Phoenix, the surface of an unshaded asphalt parking lot can reach 150 degrees Fahrenheit. A few yards away, beneath a mature mesquite tree, the ground may be 40 degrees cooler. This difference is why many researchers, including my own team, have come to see street trees as one of the most effective tools a city has against extreme heat.</p>
<p><b class="pn">2</b>Trees cool their surroundings in two ways. The first is shade: a leaf canopy blocks sunlight before it can warm pavement, walls, and people. The second is less obvious. Trees pull water from the soil and release it through tiny pores in their leaves, a process called transpiration. As that water evaporates, it absorbs heat from the surrounding air, much as sweat cools the skin.</p>
<p><b class="pn">3</b>In a study of twelve neighborhoods, we found that blocks where trees covered at least 40 percent of the area were, on average, 5 degrees cooler in the late afternoon than nearby blocks with little canopy. Those few degrees matter. During heat waves, emergency room visits rise with each additional degree. A city that plants trees, in other words, is not just beautifying its streets. It is protecting its residents' health.</p>
<h4>Passage B</h4>
<p><b class="pn">1</b>No one in my profession doubts that trees cool cities. The question we face is a practical one: how quickly, and at what cost? A sapling planted this spring will not cast meaningful shade for fifteen or twenty years. In a dry climate, it will need regular watering the entire time, and roughly one in four young street trees dies before reaching maturity, often because no one was assigned to water it.</p>
<p><b class="pn">2</b>That is why I urge cities to treat trees as one part of a larger plan rather than the whole plan. Some measures work immediately. Roofs coated with reflective paint can stay dozens of degrees cooler than dark roofs on the same afternoon. Shade structures over bus stops protect people who must wait in the sun today, not two decades from now. Lighter-colored pavement, while not a perfect solution, reflects more sunlight than standard asphalt.</p>
<p><b class="pn">3</b>None of this means we should stop planting. It means we should plant carefully, budget for the years of care each tree requires, and pair new trees with solutions that help the people who are hot right now.</p>`;

window.TEST = {
  id: 'act-diag-1', exam: 'ACT', title: 'ACT Diagnostic',
  rules: [
    'Three timed sections at real ACT pace: English, Math, and Reading.',
    'Answers stay hidden until the end, like test day. Flag anything you want to revisit before finishing a section.',
    'Guess rather than leave a blank. The ACT has no penalty for wrong answers.',
    'A calculator is fine for Math. Keep scratch paper handy.',
    'At the end you get a skill-by-skill breakdown and an explanation for every question.'
  ],
  sections: [
  { name: 'English', minutes: 17, pace: 'about 42 seconds each, the real ACT pace', note: 'Two passages. Choose the best version of each underlined part, or answer the question about the passage.', passages: { LOG, RADIO }, qs: [
    { p: 'LOG', u: 1, stem: under(1), ch: [NC, 'years, and nobody,', 'years nobody', 'years; nobody'], a: 3, cat: CSE, topic: 'Sentence structure',
      why: 'Two complete sentences ("The crates sat… for sixty years" and "nobody opened them") can\'t be joined by a comma alone. A semicolon can join them. {2} runs them together, and {1} adds a comma that splits "nobody" from its verb.' },
    { p: 'LOG', u: 2, stem: under(2), ch: [NC, 'volunteered, offering assistance and help.', 'volunteered to help.', 'volunteered her helpful assistance.'], a: 2, cat: KLA, topic: 'Concision & tone',
      why: '"Assistance" and "help" mean the same thing, and "volunteered" already says she offered. {2} says it once. The rest repeat the idea.' },
    { p: 'LOG', u: 3, stem: under(3), ch: [NC, 'are faded', 'were fading', 'has faded'], a: 3, cat: CSE, topic: 'Grammar & agreement',
      why: 'The subject is "handwriting," which is singular; "in the oldest ledgers" is just a phrase in between. Singular subject, singular verb: "has faded."' },
    { p: 'LOG', u: 4, stem: under(4), ch: [NC, 'For example,', 'Nevertheless,', 'Similarly,'], a: 1, cat: POW, topic: 'Transitions',
      why: 'Sentence 2 says the work was slow. Transcribing only two pages in a day is an example of that, so "For example" fits. Nothing is being contrasted or compared.' },
    { p: 'LOG', u: 5, stem: 'The writer wants to add this sentence to Paragraph 2: "Some pages had also stuck together from years of damp air." The sentence would most logically be placed after:', ch: ['Sentence 1.', 'Sentence 2.', 'Sentence 3.', 'Sentence 4.'], a: 2, cat: POW, topic: 'Placement',
      why: 'The word "also" points back to another problem with the ledgers. Sentence 3 names the first one (faded handwriting), so the new sentence belongs right after it, before the example of how slow the work was.' },
    { p: 'LOG', u: 6, stem: under(6), ch: [NC, "keeper's notes", "keepers's notes", "keepers' notes"], a: 3, cat: CSE, topic: 'Punctuation',
      why: 'The notes belong to many keepers over a century, so the owner is plural. A plural ending in s takes just an apostrophe: keepers\'. {0} is missing the apostrophe; {1} would mean a single keeper.' },
    { p: 'LOG', u: 7, stem: 'At Point A, the writer is considering adding: "Sailboats tip over more easily than motorboats because they are narrow and carry a tall mast." Should the writer make this addition?', ch: [
      'Yes, because it explains why the boys needed to be rescued.',
      'Yes, because it shows that the keepers understood boats.',
      'No, because it shifts the focus from what the ledgers recorded to a general fact about boat design.',
      'No, because it contradicts the claim that the keepers recorded the weather.'], a: 2, cat: POW, topic: 'Add / Delete',
      why: 'The paragraph is about the surprising things the keepers wrote down. A general fact about sailboats has nothing to do with that. {3} gives a "No" with a false reason: nothing is contradicted.' },
    { p: 'LOG', u: 8, stem: under(8), ch: [NC, 'two years were needed by the project.', 'Delgado and four volunteers needed two years.', 'it took two years for the project.'], a: 2, cat: CSE, topic: 'Sentence structure',
      why: 'The opening phrase ("Scanning every page…") describes whoever did the scanning, so a person has to come right after the comma. A project can\'t scan, and neither can "two years" or "it."' },
    { p: 'LOG', u: 9, stem: under(9), ch: [NC, 'is scanning', 'will scan', 'had scanned'], a: 3, cat: CSE, topic: 'Grammar & agreement',
      why: '"By the end of 2025" marks an action finished before a past moment, which takes the past perfect: "had scanned."' },
    { p: 'LOG', u: 10, stem: under(10), ch: [NC, 'audience:', 'audience, being', 'audience. Including'], a: 1, cat: CSE, topic: 'Punctuation',
      why: 'What follows is a list that explains "audience," not a complete sentence, so a semicolon is wrong. A colon after a complete clause introduces a list. {3} creates a fragment.' },
    { p: 'LOG', u: 11, stem: under(11), ch: [NC, 'jumped past.', 'overlooked.', 'went around.'], a: 2, cat: KLA, topic: 'Word choice',
      why: '"Overlooked" is the precise word for failing to notice or record something. The others are physical motions and sound casual or odd here.' },
    { p: 'LOG', u: 0, stem: 'Suppose the writer\'s goal had been to show how an everyday record can become historically valuable. Would this essay accomplish that goal?', ch: [
      'Yes, because it shows how routine nightly entries turned out to hold details that researchers and families now use.',
      'Yes, because it explains how and why the lighthouse was automated in 1961.',
      'No, because it focuses mainly on Delgado\'s career as a teacher.',
      'No, because it never explains who wrote in the ledgers.'], a: 0, cat: POW, topic: 'Best accomplishes',
      why: 'The essay moves from ordinary nightly records to a database used by biologists, historians and families. That is exactly the goal. {1} is true but beside the point; {2} and {3} are false.' },
    { p: 'RADIO', u: 13, stem: under(13), ch: [NC, 'are broadcasting', 'have broadcast', 'broadcasts'], a: 3, cat: CSE, topic: 'Grammar & agreement',
      why: 'The subject is "WKRS," one station, so the verb is singular: "broadcasts." The appositive between commas doesn\'t change that.' },
    { p: 'RADIO', u: 14, stem: under(14), ch: [NC, 'four miles of distance away.', 'a distance far as four miles.', 'four miles away.'], a: 3, cat: KLA, topic: 'Concision & tone',
      why: '"Reaches" already implies "as far as," and miles are already a distance. {3} says it in the fewest words without losing meaning.' },
    { p: 'RADIO', u: 15, stem: under(15), ch: [NC, 'For instance,', 'Today,', 'Similarly,'], a: 2, cat: POW, topic: 'Transitions',
      why: 'The sentence before is about 1979; this one is about how the station runs now. "Today" marks that shift in time. Starting as a weekend club didn\'t cause the 18-hour schedule, so "As a result" is wrong.' },
    { p: 'RADIO', u: 16, stem: under(16), ch: [NC, 'who choose, all the music themselves,', 'who choose all the music, themselves', 'who choose all the music themselves,'], a: 3, cat: CSE, topic: 'Punctuation',
      why: 'The clause "who choose all the music themselves" is extra information set off by commas. It opened with a comma, so it has to close with one too.' },
    { p: 'RADIO', u: 17, stem: under(17), ch: [NC, 'airs, the students', 'airs, and, the students', 'airs. Because the students'], a: 0, cat: CSE, topic: 'Sentence structure',
      why: 'Both sentences are complete as written, so NO CHANGE works. {1} makes a comma splice, {2} puts a stray comma after "and," and {3} turns the second sentence into a fragment. (On the real test, NO CHANGE is right about a quarter of the time.)' },
    { p: 'RADIO', u: 18, stem: 'The writer is considering deleting the underlined sentence. Should the writer make this deletion?', ch: [
      'Yes, because it repeats information given earlier in the paragraph.',
      'Yes, because it shifts the focus away from the radio station.',
      'No, because it gives specific examples of the information the station provided during the emergency.',
      'No, because it explains how the backup generator worked.'], a: 2, cat: POW, topic: 'Add / Delete',
      why: 'Without this sentence, the reader learns the station stayed on air but not why that mattered. It supplies the specifics that make the callers\' reaction make sense. {3} is a "No" with the wrong reason.' },
    { p: 'RADIO', u: 19, stem: under(19), ch: [NC, 'had been essential.', 'were super clutch.', 'totally saved everybody.'], a: 1, cat: KLA, topic: 'Concision & tone',
      why: 'The essay\'s tone is straightforward and formal. Only {1} keeps that tone; the others are slang.' },
    { p: 'RADIO', u: 20, stem: under(20), ch: [NC, 'admitted', 'confessed', 'owned up to'], a: 0, cat: KLA, topic: 'Word choice',
      why: '"Acknowledged" means recognized, which is what an award does. The other choices all suggest admitting to something wrong.' },
    { p: 'RADIO', u: 21, stem: under(21), ch: [NC, "they're", "it's", 'its'], a: 3, cat: CSE, topic: 'Grammar & agreement',
      why: 'The pronoun refers to "the station," which is singular, so the possessive is "its." "It\'s" means "it is."' },
    { p: 'RADIO', u: 22, stem: under(22), ch: [NC, 'as freshmen; often', 'as freshmen often', 'as, freshmen often'], a: 2, cat: CSE, topic: 'Punctuation',
      why: 'The subject is "Students who join the station as freshmen" and the verb is "stay." A comma between a subject and its verb is wrong, and a semicolon is worse.' },
    { p: 'RADIO', u: 0, stem: 'The writer wants to add this sentence: "The generator had been donated by a local hardware store only a month earlier." The sentence would most logically be placed:', ch: [
      'at the end of Paragraph 1.', 'after the first sentence of Paragraph 2.', 'after the first sentence of Paragraph 3.', 'at the end of Paragraph 4.'], a: 2, cat: POW, topic: 'Placement',
      why: '"The generator" needs something to refer back to. The backup generator is introduced in the first sentence of Paragraph 3, so the new sentence goes right after it.' },
    { p: 'RADIO', u: 24, stem: 'Which choice best concludes the essay by returning to an image from its opening?', ch: [NC,
      'The station plays mostly rock and pop music.',
      'Radio has been around since the early twentieth century.',
      'Each morning, the next group of students squeezes into the same small closet, ready to switch on the microphone.'], a: 3, cat: POW, topic: 'Best accomplishes',
      why: 'The essay opens with students switching on a microphone in a converted supply closet. {3} brings back that image. The others add new details instead of closing the loop.' }
  ] },
  { name: 'Math', minutes: 22, pace: 'about 67 seconds each, the real ACT pace', note: 'Calculator allowed. Every question has four choices, as on the current ACT.', qs: [
    { stem: 'Which of the following is equal to (2<sup>3</sup>)<sup>2</sup> · 2<sup>−4</sup>?', ch: ['2', '4', '8', '16'], a: 1, cat: PHM, topic: 'Number & quantity',
      why: '(2³)² = 2⁶. Then 2⁶ · 2⁻⁴ = 2⁶⁻⁴ = 2² = 4. Multiply powers of the same base by adding exponents; raise a power to a power by multiplying them.' },
    { stem: 'For the imaginary number <i>i</i>, where <i>i</i><sup>2</sup> = −1, what is (3 + 2<i>i</i>)(3 − 2<i>i</i>)?', ch: ['5', '13', '9 + 12<i>i</i>', '13 − 12<i>i</i>'], a: 1, cat: PHM, topic: 'Number & quantity',
      why: 'FOIL: 9 − 6i + 6i − 4i² = 9 − 4(−1) = 13. The trap is 5, which forgets that i² = −1 flips the sign.' },
    { stem: 'If 3(<i>x</i> − 4) = 2<i>x</i> + 5, what is the value of <i>x</i>?', ch: ['1', '7', '17', '−7'], a: 2, cat: PHM, topic: 'Algebra',
      why: 'Distribute: 3x − 12 = 2x + 5. Subtract 2x and add 12: x = 17. Check: 3(13) = 39 and 2(17) + 5 = 39.' },
    { stem: 'If 2<i>x</i> + <i>y</i> = 11 and <i>x</i> − <i>y</i> = 1, what is the value of <i>y</i>?', ch: ['2', '4', '5', '3'], a: 3, cat: PHM, topic: 'Algebra',
      why: 'Add the equations to cancel y: 3x = 12, so x = 4. Then 4 − y = 1, so y = 3. The trap is 4, which is x.' },
    { stem: 'Which of the following describes all solutions to |2<i>x</i> − 3| ≤ 7?', ch: ['−2 ≤ <i>x</i> ≤ 5', '<i>x</i> ≤ 5', '−5 ≤ <i>x</i> ≤ 2', '<i>x</i> ≤ −2 or <i>x</i> ≥ 5'], a: 0, cat: PHM, topic: 'Algebra',
      why: 'An absolute value at most 7 means −7 ≤ 2x − 3 ≤ 7. Add 3: −4 ≤ 2x ≤ 10. Divide by 2: −2 ≤ x ≤ 5. {3} is the answer to "≥ 7".' },
    { stem: 'What is the sum of the solutions of <i>x</i><sup>2</sup> − 5<i>x</i> − 14 = 0?', ch: ['−5', '14', '−9', '5'], a: 3, cat: PHM, topic: 'Algebra',
      why: 'Factor: (x − 7)(x + 2) = 0, so x = 7 or x = −2, and 7 + (−2) = 5. Shortcut: for x² + bx + c, the solutions add to −b.' },
    { stem: 'If <i>f</i>(<i>x</i>) = 2<i>x</i><sup>2</sup> − 3<i>x</i>, what is <i>f</i>(−2)?', ch: ['−2', '2', '14', '−14'], a: 2, cat: PHM, topic: 'Functions',
      why: '2(−2)² − 3(−2) = 2(4) + 6 = 14. Put the −2 in parentheses so the square and the minus sign both come out right.' },
    { stem: 'If <i>f</i>(<i>x</i>) = <i>x</i> + 3 and <i>g</i>(<i>x</i>) = <i>x</i><sup>2</sup>, what is <i>f</i>(<i>g</i>(4))?', ch: ['49', '11', '19', '22'], a: 2, cat: PHM, topic: 'Functions',
      why: 'Work inside out: g(4) = 16, then f(16) = 19. The trap is 49, which is g(f(4)), the wrong order.' },
    { stem: 'A line passes through (1, 4) and (3, 10). Which is an equation of the line?', ch: ['<i>y</i> = 2<i>x</i> + 2', '<i>y</i> = 3<i>x</i> − 1', '<i>y</i> = 3<i>x</i> + 1', '<i>y</i> = 6<i>x</i> − 2'], a: 2, cat: PHM, topic: 'Functions',
      why: 'Slope = (10 − 4)/(3 − 1) = 3. Then 4 = 3(1) + b gives b = 1. Check the other point: 3(3) + 1 = 10. {0} works for (1, 4) only.' },
    { stem: 'A right triangle has legs of length 9 and 12. What is the length of the hypotenuse?', ch: ['√63', '21', '18', '15'], a: 3, cat: PHM, topic: 'Geometry',
      why: '9² + 12² = 81 + 144 = 225, and √225 = 15. It is a 3-4-5 triangle scaled by 3.' },
    { stem: 'A circle in the standard (<i>x</i>, <i>y</i>) coordinate plane has equation (<i>x</i> − 3)<sup>2</sup> + (<i>y</i> + 2)<sup>2</sup> = 49. What are its center and radius?', ch: ['center (3, −2), radius 7', 'center (−3, 2), radius 7', 'center (3, −2), radius 49', 'center (−3, 2), radius 49'], a: 0, cat: PHM, topic: 'Geometry',
      why: 'In (x − h)² + (y − k)² = r², the center is (h, k) and the right side is r². So the center is (3, −2) and r = √49 = 7. The signs inside flip.' },
    { stem: 'Two angles of a triangle measure 48° and 67°. What is the measure of the third angle?', ch: ['133°', '115°', '75°', '65°'], a: 3, cat: PHM, topic: 'Geometry',
      why: 'The angles of a triangle add to 180°: 180 − 48 − 67 = 65. 115° is 48 + 67, the exterior angle, a common slip.' },
    { stem: 'In right triangle ABC, the hypotenuse has length 10 and the side opposite angle A has length 6. What is cos A?', ch: ['3/5', '4/5', '3/4', '4/3'], a: 1, cat: PHM, topic: 'Geometry',
      why: 'The third side is √(100 − 36) = 8, and it is adjacent to A. Cosine = adjacent/hypotenuse = 8/10 = 4/5. {0} is sine; {2} is tangent.' },
    { stem: 'The mean of five numbers is 12. Four of the numbers are 8, 10, 14, and 15. What is the fifth number?', ch: ['11', '12', '13', '15'], a: 2, cat: PHM, topic: 'Statistics & probability',
      why: 'Mean 12 for five numbers means they total 60. The four given add to 47, so the fifth is 13. Work with totals, not averages.' },
    { stem: 'A bag holds 4 red marbles and 6 blue marbles. Two marbles are drawn at random, one after the other, without replacement. What is the probability that both are red?', ch: ['4/25', '2/15', '2/5', '1/5'], a: 1, cat: PHM, topic: 'Statistics & probability',
      why: '4/10 for the first red, then 3/9 for the second (one red is gone): 4/10 · 3/9 = 12/90 = 2/15. {0} is the answer with replacement.' },
    { stem: 'A jacket costs $80. It is on sale for 25% off, and then an 8% sales tax is added to the sale price. What is the total cost?', ch: ['$59.20', '$64.80', '$66.40', '$86.40'], a: 1, cat: IES, topic: 'Percents',
      why: '$80 × 0.75 = $60 sale price, then $60 × 1.08 = $64.80. {2} subtracts 25% and adds 8% in one step (a 17% discount), which is not how successive percents work.' },
    { stem: 'In a class of 40 students, the ratio of boys to girls is 3 to 5. How many girls are in the class?', ch: ['15', '24', '25', '30'], a: 2, cat: IES, topic: 'Ratios & rates',
      why: '3 + 5 = 8 parts, and 40 ÷ 8 = 5 students per part. Girls are 5 parts: 25. {0} is the number of boys.' },
    { stem: 'The price of a book rose from $40 to $50. By what percent did the price increase?', ch: ['10%', '20%', '25%', '50%'], a: 2, cat: IES, topic: 'Percents',
      why: 'Percent change = change ÷ original = 10/40 = 25%. {1} divides by the new price instead.' },
    { stem: 'A car travels 150 miles in 2.5 hours. At the same rate, how many miles will it travel in 4 hours?', ch: ['200', '260', '375', '240'], a: 3, cat: IES, topic: 'Ratios & rates',
      why: 'Rate = 150 ÷ 2.5 = 60 miles per hour, and 60 × 4 = 240.' },
    { stem: 'A recipe uses 3/4 cup of sugar to make 12 cookies. How many cups of sugar are needed for 30 cookies?', ch: ['1 1/2', '1 3/4', '1 7/8', '2 1/4'], a: 2, cat: IES, topic: 'Ratios & rates',
      why: '30 cookies is 30/12 = 2.5 batches, and 2.5 × 3/4 = 15/8 = 1 7/8 cups.' }
  ] },
  { name: 'Reading', minutes: 20, pace: 'about 67 seconds each, the real ACT pace', note: 'Two passages: a short story, then a pair of related passages. Look back at the text as much as you like.', passages: { PIANO, TREES }, qs: [
    { p: 'PIANO', stem: 'The passage is mainly about:', ch: [
      'a narrator\'s first experience of tuning a piano under his uncle\'s watch, and what it earned him.',
      'a boy\'s struggle to convince his mother that he is ready to work.',
      'an elderly woman\'s memories of her late husband\'s music.',
      'the history of piano tuning as a trade.'], a: 0, cat: KID, topic: 'Main idea',
      why: 'Most of the passage follows the narrator learning to hear the beat and tune one string, ending with Felipe\'s quiet approval. The other choices are details or things the passage never covers.' },
    { p: 'PIANO', stem: 'According to the passage, during his first two weeks with Felipe, the narrator mainly:', ch: [
      'practiced striking notes on different pianos.', 'asked Felipe questions about tuning.', 'carried Felipe\'s case and watched him work.', 'packed lunches for himself and his uncle.'], a: 2, cat: KID, topic: 'Details & inference',
      why: 'Paragraph 2: he "was not allowed to touch a single key," carried the case, and "sat on a folding chair and watched." He didn\'t ask his question until the third Monday.' },
    { p: 'PIANO', stem: 'The detail that Felipe sat in the folding chair and ate one of the narrator\'s sandwiches (paragraph 6) most strongly suggests that Felipe:', ch: [
      'wanted to rest because his arm ached.', 'had forgotten to bring his own lunch.', 'was unhappy with the narrator\'s mistakes.', 'was deliberately leaving the work entirely to the narrator.'], a: 3, cat: KID, topic: 'Details & inference',
      why: 'Right after "Felipe did not help," he settles into the narrator\'s usual chair: the roles have swapped on purpose. Nothing says he forgot lunch or was unhappy, and it is the narrator\'s arm that aches.' },
    { p: 'PIANO', stem: 'As it is used in paragraph 4, the word <i>caught</i> most nearly means:', ch: ['grabbed.', 'detected.', 'trapped.', 'understood the meaning of.'], a: 1, cat: CS, topic: 'Words in context',
      why: 'He finally hears the faint pulse he had been missing, so "caught" means noticed or detected. Swap each choice into the sentence to test it.' },
    { p: 'PIANO', stem: 'The phrase "like a ripple moving across a pond" (paragraph 4) mainly serves to:', ch: [
      'help the reader imagine the beat as a slow, regular wave in the sound.', 'suggest that the piano had been damaged by water.', 'show that the narrator found the lesson boring.', 'contrast Felipe\'s calm with the narrator\'s nervousness.'], a: 0, cat: CS, topic: 'Craft & structure',
      why: 'The simile describes the "slow wobble" Felipe tells him to listen for, turning a sound into something you can picture.' },
    { p: 'PIANO', stem: 'It can most reasonably be inferred that Mrs. Okafor pressed one key "again and again" (paragraph 7) because she:', ch: [
      'thought the note still sounded wrong.', 'had forgotten how the hymn continued.', 'wanted Felipe to retune the whole piano.', 'noticed the note the narrator had tuned and was pleased with it.'], a: 3, cat: KID, topic: 'Details & inference',
      why: 'She stops on "my key, the one I had tuned," then looks at the narrator and smiles. The smile tells you her reaction is approval, not a complaint.' },
    { p: 'PIANO', stem: 'The phrase "and I was right" at the end of the passage indicates that the story is told by:', ch: [
      'the narrator as a boy, on the day it happened.', 'Felipe, describing his nephew.', 'an older narrator looking back on that summer.', 'the narrator\'s mother, retelling her son\'s story.'], a: 2, cat: CS, topic: 'Craft & structure',
      why: 'Only someone looking back from much later could know that this was the highest praise he would ever get. That marks an adult narrator remembering.' },
    { p: 'PIANO', stem: 'According to Felipe, the most important quality for tuning pianos is:', ch: ['patience.', 'strong arms.', 'a good ear.', 'years of training.'], a: 0, cat: KID, topic: 'Details & inference',
      why: 'Paragraph 1: "People think it is about the ear… It is about patience." {2} is what people wrongly think.' },
    { p: 'PIANO', stem: 'Paragraphs 3–5 mainly show that Felipe teaches by:', ch: [
      'giving long explanations before letting the narrator try.', 'asking the narrator\'s mother for advice.', 'comparing pianos he has tuned in the past.', 'having the narrator do the work rather than explaining it.'], a: 3, cat: CS, topic: 'Craft & structure',
      why: 'Asked what he listens for, Felipe "handed me the hammer instead of answering," then gives one short instruction. He teaches by doing.' },
    { p: 'TREES', stem: 'The main purpose of Passage A is to:', ch: [
      'describe how mesquite trees survive in the desert.', 'argue that street trees are an effective way to reduce urban heat and protect health.', 'compare the costs of different ways to cool a city.', 'explain why asphalt gets hotter than grass.'], a: 1, cat: KID, topic: 'Main idea',
      why: 'Passage A opens with a temperature contrast, explains how trees cool, gives study results, and ends on health. Costs (choice {2}) are Passage B\'s focus.' },
    { p: 'TREES', stem: 'According to Passage A, transpiration cools the air because:', ch: [
      'leaves block sunlight before it reaches the ground.', 'trees pull cool water up from deep in the soil.', 'water released by the leaves absorbs heat as it evaporates.', 'tree roots keep pavement from cracking.'], a: 2, cat: KID, topic: 'Details & inference',
      why: 'Paragraph 2: as the water "evaporates, it absorbs heat from the surrounding air." {0} is the first way trees cool, shade, not transpiration.' },
    { p: 'TREES', stem: 'In Passage A, the comparison to sweat (paragraph 2) mainly serves to:', ch: [
      'explain an unfamiliar process by relating it to a familiar one.', 'suggest that trees can become overheated like people.', 'introduce the health effects discussed later.', 'question whether transpiration really cools the air.'], a: 0, cat: CS, topic: 'Craft & structure',
      why: 'Most readers know sweating cools you. The author uses that to make transpiration easy to grasp.' },
    { p: 'TREES', stem: 'According to Passage B, a common reason young street trees die is that:', ch: [
      'they are planted in the wrong season.', 'reflective roofs make the air around them too hot.', 'they are shaded by taller buildings.', 'no one was assigned to water them.'], a: 3, cat: KID, topic: 'Details & inference',
      why: 'Paragraph 1 of Passage B: young trees often die "because no one was assigned to water it."' },
    { p: 'TREES', stem: 'As it is used in Passage B, paragraph 2, the word <i>treat</i> most nearly means:', ch: ['cure.', 'pay for.', 'regard.', 'entertain.'], a: 2, cat: CS, topic: 'Words in context',
      why: 'To "treat trees as one part of a larger plan" is to regard or consider them that way. "Cure" is a different meaning of treat.' },
    { p: 'TREES', stem: 'In Passage B, the examples of reflective roofs, shade structures, and lighter pavement mainly serve to:', ch: [
      'illustrate measures that provide cooling right away.', 'show that trees are no longer needed.', 'list the planner\'s past projects.', 'explain why trees take so long to grow.'], a: 0, cat: CS, topic: 'Craft & structure',
      why: 'They follow "Some measures work immediately," and each one is something that helps now. Paragraph 3 rules out {1}.' },
    { p: 'TREES', stem: 'Both authors would most likely agree that:', ch: [
      'cities should stop planting trees in dry climates.', 'trees lower temperatures in cities.', 'reflective roofs work better than trees.', 'heat has little effect on health.'], a: 1, cat: IKI, topic: 'Paired passages',
      why: 'Passage A argues it, and Passage B opens with "No one in my profession doubts that trees cool cities." B explicitly rejects choice {0}.' },
    { p: 'TREES', stem: 'How would the author of Passage B most likely respond to the final claim of Passage A, that a city planting trees "is protecting its residents\' health"?', ch: [
      'By rejecting it, because trees do not lower temperatures enough to matter.',
      'By arguing that health is not a city planner\'s concern.',
      'By agreeing completely and urging cities to rely on trees alone.',
      'By agreeing in the long run, but noting that new trees take many years to help, so faster measures are also needed.'], a: 3, cat: IKI, topic: 'Paired passages',
      why: 'Passage B accepts that trees cool cities but stresses the 15–20 year wait and recommends pairing trees with immediate measures.' },
    { p: 'TREES', stem: 'Compared with Passage A, Passage B places more emphasis on:', ch: [
      'scientific explanations of how trees cool the air.', 'personal stories from residents of hot neighborhoods.', 'the practical costs and timelines of putting cooling measures in place.', 'temperature data from a study of neighborhoods.'], a: 2, cat: IKI, topic: 'Paired passages',
      why: 'Passage A leans on science and study data ({0} and {3} describe Passage A). Passage B asks "how quickly, and at what cost?" and focuses on watering, survival rates and budgets.' }
  ] }
  ]
};
})();
