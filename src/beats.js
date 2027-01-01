export const levels = ['Beginner', 'Intermediate', 'Advanced']
export const tracks = ['hat', 'snare', 'kick']
export const labels = ['Hi-hat', 'Snare', 'Kick']
export const symbols = [['.', 'x', 'o'], ['.', 'x', 'g'], ['.', 'x']]

const eighths = 'xx xx xx xx'
const quarters = 'x. x. x. x.'
const backbeat = '.. x. .. x.'
const basicKick = 'x. .. x. ..'
const tight = 'x.x. x.x. x.x. x.x.'
const back16 = '.... x... .... x...'

// Each group is one quarter note. o opens the hats and g is a ghost note.
// Triplet grooves have three equal subdivisions, even when the middle one is silent.
// IDs are permanent storage keys for a player's edits, tempo and favorites.
// The chapter order only determines the printed number and navigation order.
const book = [
  { title: 'First beats', level: 0, patterns: [
    [0, 'The Backbeat', 80, eighths, backbeat, basicKick,
      'Kick on 1 and 3. Snare on 2 and 4.',
      'Add one kick. Can a friend copy your beat by ear?'],
    [1, 'Big Stomp', 84, quarters, backbeat, quarters,
      'Kick on every count. Add the snare on 2 and 4.',
      'Keep your foot going while your hands take a bar off.'],
    [2, 'Four on the Floor', 88, eighths, backbeat, quarters,
      'Keep the kick steady and fit two hi-hats to each kick.',
      'Play the numbered hi-hats louder than the ones in between.'],
    [3, 'Half-Time', 92, eighths, '.. .. x. ..', 'x. .. .. ..',
      'Wait until 3 for one big snare hit.',
      'Count out loud. See how big the spaces sound with just one snare.'],
  ] },

  { title: 'Moving the kick', level: 0, patterns: [
    [4, 'Double Kick', 76, eighths, backbeat, 'xx .. x. ..',
      'Play two kicks in a row on 1 and the “&” after it.',
      'Mute the snare. Line up both kicks with the first two hi-hats.'],
    [5, 'The Pickup', 80, eighths, backbeat, 'x. .. x. .x',
      'Sneak in a kick just before the beat starts over.',
      'Listen across the loop. Play the last kick and the first kick as a pair.'],
    [6, 'Side Step', 82, eighths, backbeat, 'x. .x .x ..',
      'Put a kick after 2 and after 3. Leave 3 itself empty on the kick.',
      'Say “two AND three AND” and tap your foot on the loud words.'],
    [7, 'Kick Switch', 86, eighths, backbeat, 'x. .x xx ..',
      'Play three kicks in a row, starting just after 2.',
      'Try the three kicks on their own. Then land the snare on 4.'],
  ] },

  { title: 'Stop and go', level: 0, patterns: [
    [24, 'Tag Team', 72, '.x .x .x .x', backbeat, basicKick,
      'Kick, hat, snare, hat. Play just one sound at a time.',
      'Let a partner play the hats. Fit the kicks and snares between the taps.'],
    [25, 'Big Air', 76, quarters, '.. .. x. ..', 'x. x. .. ..',
      'Two heavy kicks, one snare, then just the hat on 4.',
      'Play the hat on 4 as softly as you can. Come back strong on 1.'],
    [26, 'Freeze Frame', 80, 'xx xx x. ..', '.. x. .. ..', basicKick,
      'Land on 3 and freeze. Leave all of 4 empty.',
      'Strike a pose in the gap. Can you both land on 1 together?'],
    [27, 'Split Screen', 74, 'xx xx .. ..', '.. x. .. x.', 'x. .. xx ..',
      'Drop the hats halfway through. Play two kicks and a snare.',
      'Play the first half together. Take turns inventing the last two counts.'],
  ] },

  { title: 'Hand patterns', level: 0, patterns: [
    [28, 'Popcorn', 78, 'xx .. xx ..', backbeat, basicKick,
      'Two hats, one snare. Start each pair of hats with a kick.',
      'Say “pop-pop, crack” twice. Now make the drums say it back.'],
    [29, 'The Engine', 82, 'x. xx x. xx', backbeat, basicKick,
      'Add a little hat tap right after each snare.',
      'Skip both extra taps for one round. Does the next round feel faster when you put them back?'],
    [30, 'Snare Echo', 72, quarters, '.. xx .. xx', basicKick,
      'Play two snare hits on “2 &” and two more on “4 &”.',
      'Play the first snare hit. Have a friend tap the echo, then swap jobs.'],
    [31, 'Hat Trick', 74, 'x. .x .. x.', backbeat, basicKick,
      'Play just three hats. Count 1, the “&” after 2, then 4.',
      'Clap the three hats while the beat loops. Try keeping those claps going when the app goes quiet.'],
  ] },

  { title: 'First fills', level: 0, patterns: [
    [32, 'Double Tap', 76, 'xx xx xx ..', '.. x. .. xx', basicKick,
      'Move both sticks to the snare for two hits on “4 &”.',
      'Play the two hits with different hands. Let the kick bring you back to 1.'],
    [33, 'Four in a Row', 70, 'xx xx .. ..', '.. x. xx xx', 'x. .. .. ..',
      'Play four even snare hits on “3 & 4 &”.',
      'Start the four hits quietly and get louder. How softly can you land back on 1?'],
    [34, 'Footwork', 72, 'x. x. .. ..', '.. x. x. x.', 'x. .. .x .x',
      'Finish with snare, kick, snare, kick on “3 & 4 &”.',
      'Listen for two kicks in a row when the beat starts over. Try that pair with the snare muted.'],
    [35, 'Round Trip', 78, 'xx x. .. .x', '.. x. xx ..', 'x. .. .. x.',
      'Play two snares on “3 &”, a kick on 4, then one hat.',
      'Use Take turns. Copy the first half, then play a different ending every time.'],
  ] },

  { title: 'Band practice', level: 0, patterns: [
    [36, 'Crowd Reply', 76, '.. .. .. ..', '.. x. .. xx', basicKick,
      'Tap your foot on 1 and 3. Clap once on 2 and twice on 4.',
      'Play the kick while a partner claps the snare hits. Swap after four bars.'],
    [37, 'Easy Soul', 84, 'x. xx xx x.', backbeat, 'x. .x .. ..',
      'Keep the hats light. Sneak in a kick just after 2.',
      'Ask a friend to hum a bass line. Can you keep the groove steady as the tune changes?'],
    [38, 'Amp Check', 76, eighths, backbeat, 'x. .. x. x.',
      'Keep the hats steady. Hit the kick and snare together on 4.',
      'On 4, line up the kick and snare. When that feels easy, try the fill on its own.'],
    [39, 'Stick Shift', 76, 'xx xx .. ..', '.. x. xx .x', 'x. .. .. x.',
      'On “3 & 4 &” play snare, snare, kick, snare.',
      'Try the ending on your knees with one foot tap. Then try three bars of rock and one fill.'],
  ] },

  { title: 'Hi-hat tricks', level: 1, patterns: [
    [8, 'Upbeats', 84, '.x .x .x .x', backbeat, quarters,
      'Play the hi-hat between the kicks, on every “&”.',
      'Rock from foot to hand. Let the snare join when that feels easy.'],
    [9, 'Open Door', 78, 'xx xx xx xo', backbeat, basicKick,
      'Open the hi-hat on the last “&”. Close it on 1.',
      'Ease up on the pedal just enough to let the last hi-hat ring.'],
    [10, 'Disco Lift', 94, 'xo xo xo xo', backbeat, quarters,
      'Open on each “&” and close on every kick.',
      'Let both feet come down together. Add the snare last.'],
    [11, 'Pocket Holes', 88, 'xx .x x. xx', backbeat, 'x. .x x. .x',
      'Leave space for the snare on 2. Play both hands on 4.',
      'Listen for the difference between the two snare hits.'],
  ] },

  { title: 'New feels', level: 1, patterns: [
    [12, 'Slow Roll', 68, 'xxx xxx xxx xxx', '... x.. ... x..', 'x.. ... x.. ...',
      'Fit three even hi-hats to each beat. Count “1 trip let”.',
      'Whisper “trip let” between the numbers while you play.'],
    [13, 'Shuffle Step', 76, 'x.x x.x x.x x.x', '... x.. ... x..', 'x.. ... x.. ...',
      'Leave out the middle hit of each triplet for a shuffle.',
      'Keep counting all three parts. Play the first and last.'],
    [14, 'Blues Train', 82, 'x.x x.x x.x x.x', '... x.. ... x..', 'x.. ..x x.. ..x',
      'Let the kick lead you into 3, then back to 1.',
      'Keep the kicks in time with the long and short hi-hats.'],
    [15, 'Lazy Shuffle', 84, 'x.x x.x x.x x.x', '.g. .g. x.. .g.', 'x.. ..x ... x..',
      'Tap the small snare notes softly. Let beat 3 ring out.',
      'Drop the quiet notes for one bar. Bring back just one at a time.'],
  ] },

  { title: 'Sixteenths', level: 2, patterns: [
    [16, 'Sixteen Steps', 64, 'xxxx xxxx xxxx xxxx', back16, 'x... .... x... ....',
      'Count “1 e & a”. Play four even hi-hats per beat.',
      'Let one hand play the hats. Slow it down until your wrist feels loose.'],
    [17, 'The Skip', 70, 'x.xx x.x. x.xx x.x.', back16, 'x... ..x. x... ....',
      'Tuck a quick hi-hat in just before each snare.',
      'Loop the words “and a TWO” with the same spacing as the hats.'],
    [18, 'Late Kick', 74, tight, back16, 'x..x ..x. x..x ....',
      'Squeeze a kick in just before each snare.',
      'Play the kicks on “a” with no help from your hands.'],
    [19, 'Ghost Walk', 76, tight, '...g x..g .g.. x...', 'x... ..x. x... ..x.',
      'Keep the tiny snare hits low. Pop the snare on 2 and 4.',
      'Hold the stick close to the head for each ghost note.'],
  ] },

  { title: 'Funk lab', level: 2, patterns: [
    [20, 'Deep Pocket', 82, tight, '..g. x..g .g.. x.g.', 'x..x ..x. x..x ....',
      'Slip a kick between the hats. Make 2 and 4 stand out.',
      'Play the beat without ghost notes, then add the first one.'],
    [21, 'Off the One', 86, 'x.x. x.xo x.xx x.x.', '...g x... .g.g x...', 'x..x .x.. ..x. ...x',
      'Open the hat before 3 and leave the kick off 3.',
      'Listen to the gap on 3. Keep your hi-hat hand steady through it.'],
    [22, 'Snare Shift', 88, 'x.xx x.x. x.xx x.x.', '...g x..g ..x. .g.x', 'x... ..x. x..x x...',
      'Shift the second backbeat to the “&” of 3.',
      'Lean into the last snare, then answer it with the first kick.'],
    [23, 'Funk Relay', 92, 'x.xx x.xo x.x. x.xx', '.g.. x.g. .g.g x..g', 'x..x .x.. ..x. .x..',
      'Keep the hats loose and thread the kick through the ghost notes.',
      'Trade bars with a partner. Keep the snare accents and invent your own kick line.']
  ] }
]

export const chapters = book.map(section => section.title)
export const beats = book.flatMap(({ level, patterns }, chapter) =>
  patterns.map(([id, name, bpm, hat, snare, kick, cue, idea]) => {
    const rows = [hat, snare, kick].map(row => row.replaceAll(' ', ''))
    const size = rows[0].length
    return { id, name, bpm, rows, size, divisions: size / 4, chapter, level, cue, idea }
  })
).map((beat, index) => ({ ...beat, number: String(index + 1).padStart(2, '0') }))
export const beatsById = new Map(beats.map(beat => [beat.id, beat]))

export const rock = { groove: 38, fill: 39 }

export function count(step, divisions) {
  return step % divisions === 0 ? String(Math.floor(step / divisions) + 1) :
    ({ 2: ['', '&'], 3: ['', 'trip', 'let'], 4: ['', 'e', '&', 'a'] })[divisions][step % divisions]
}
export function validRows(rows, beat) {
  return Array.isArray(rows) && rows.length === 3 && rows.every((row, i) =>
    typeof row === 'string' && row.length === beat.size && [...row].every(x => symbols[i].includes(x)))
}
export function changeHit(rows, i, step, extended = false) {
  const choices = symbols[i]
  const old = rows[i][step]
  const hit = extended ? choices[(choices.indexOf(old) + 1) % choices.length] : old === '.' ? 'x' : '.'
  return rows.map((row, r) => r === i ? row.slice(0, step) + hit + row.slice(step + 1) : row)
}
export const ideas = [
  'Play together. One of you takes the kick, the other plays the snare. Then swap.',
  'Make one change to the grid. Can your partner hear what changed?',
  'Turn on Take turns. Copy the beat once, then give it your own ending.',
  'Start super quiet. Play a little louder each time around.',
  'Mute your favorite part and fill the gap yourself.',
  'Play four bars with the click, then switch it off and keep the pulse going.',
  'Have someone clap on 2 and 4 while you play. Now trade jobs.',
  'Pick a sound in the room and use it as your snare for one round.'
]
