import { icon, drum, bulb } from './art.js'
import { beats, beatsById, rock, labels, tracks, chapters, levels, ideas, count, validRows, changeHit } from './beats.js'
import * as player from './player.js'
import logo from '../assets/mark.svg'
import cat from '../assets/cat.webp'
import labCat from '../assets/lab.webp'
import { Lab, labStorage, grids, blank, blankRows, resizeGrid, labBeat } from './lab.js'

const $ = selector => document.querySelector(selector)
const $$ = selector => [...document.querySelectorAll(selector)]
const key = 'beatbook-v1'
const getSaved = (storageKey = key) => {
  try { return JSON.parse(localStorage.getItem(storageKey)) || {} } catch { return {} }
}
const saved = getSaved()
const isId = n => beatsById.has(n)
const favorites = new Set(Array.isArray(saved.stars) ? saved.stars.filter(isId) : [])
const drafts = {}
for (const beat of beats) {
  const rows = saved.drafts?.[beat.id]
  if (validRows(rows, beat)) drafts[beat.id] = rows
}
const settings = {}
for (const beat of beats) {
  const bpm = saved.settings?.[beat.id]
  if (Number.isInteger(bpm) && bpm >= 40 && bpm <= 180) settings[beat.id] = bpm
}

let beat, rows, bpm, muted, idea, page, active = null, level = -1
let turns = false, metronome = false, playing = false, toastTimer
let hold, longHit, suppressClick
const lab = new Lab(getSaved(labStorage))
const inLab = () => page === 'BeatLab'
let lessonId = isId(saved.id) ? saved.id : 0
let combined = false, part = 0
const displayed = () => combined && part === 3 ? beatsById.get(rock.fill) : beat
const pattern = id => drafts[id] || beatsById.get(id).rows
function summary() {
  const state = { beat, rows, bpm, muted, metronome, turns }
  if (combined) {
    const groove = pattern(rock.groove)
    state.sequence = [groove, groove, groove, pattern(rock.fill)]
  }
  return state
}

function announce(message) {
  const box = $('#notice')
  box.textContent = message
  box.classList.add('show')
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => box.classList.remove('show'), 2400)
}
function persist() {
  try {
    localStorage.setItem(key, JSON.stringify({ stars: [...favorites], id: lessonId, drafts, settings }))
  } catch { announce('Changes will last until this page closes.') }
}
function heart(id) {
  const loved = favorites.has(id)
  const label = (loved ? 'Remove from' : 'Add to') + ' favorites'
  return `<button class="favorite round" data-save="${id}" aria-label="${label} · ${beatsById.get(id).name}" title="${label}" aria-pressed="${loved}">${icon('Heart', 22, loved)}</button>`
}
function difficulty(l) {
  return `<span class="difficulty"><span class="meter l${l}" aria-hidden="true"><i></i><i></i><i></i></span>${levels[l]}</span>`
}

$('#root').innerHTML = `
  <header><div class="shell navrow">
    <button class="brand" data-nav="Practice" aria-label="Beatbook home"><img src="data:image/svg+xml;base64,${logo}" alt="">Beatbook</button>
    <nav aria-label="Main">
      ${[['Practice', 'AudioLines'], ['Beat library', 'BookOpen'], ['BeatLab', 'FlaskConical'], ['Favorites', 'Heart']].map(([name, ico]) =>
        `<button data-nav="${name}">${icon(ico, 19)}${name}</button>`).join('')}
    </nav>
    <button class="dice" id="surprise">${icon('Dices', 20)}Surprise me</button>
  </div></header>
  <main class="shell" id="main"></main>
  <dialog id="help">
    <div class="helphead"><h2>Playing a beat</h2><button class="round" id="close" aria-label="Close help">${icon('X')}</button></div>
    <div id="offline-help" hidden>
      <strong id="offline-state" role="status"></strong>
      <p id="install-tip">On iPad, use Safari’s Share menu to add Beatbook to your Home Screen. Open the icon once while online and wait for “Ready offline”.</p>
    </div>
    <p>Hit <b>Play</b> and listen. Follow the counts from left to right. Play the colored squares in the same column together.</p>
    <div class="guide">
      <span class="tile hat hit">×</span> Hi-hat <span class="tile hat hit opened">×</span> Open hi-hat
      <span class="tile snare hit"><i></i></span> Snare <span class="tile snare hit ghost"><i></i></span> Quiet snare
      <span class="tile kick hit"><i></i></span> Kick <span class="tile"></span> Rest
    </div>
    <h3>Learn by ear</h3>
    <p>Tap a drum picture to hear it. Use its speaker to mute it and play that part yourself. Switch on <b>Click</b> for a steady pulse.</p>
    <h3>Take turns</h3>
    <p>Listen for one bar. The drums go quiet for the next bar so you can answer. The counts keep moving and the click stays on if you chose it.</p>
    <h3>Find a new beat</h3>
    <p>Pick a level in <b>Beat library</b>. <b>Surprise me</b> shuffles through that level. Choose <b>All beats</b> to mix all three levels.</p>
    <h3>BeatLab</h3>
    <p>Tap a blank square to start. Pick 8ths, triplets or 16ths for two, three or four squares per count. Changing grids moves hits to the nearest available square. Undo brings the previous pattern back.</p>
    <p>Use <b>Copy a lesson</b> to get a head start. Name your version and choose <b>Save beat</b>. The two sheets next to a saved beat make a new copy.</p>
    <h3>Make it yours</h3>
    <p>Tap a square to add or remove a hit. Hold it or use Shift + click to cycle through sounds. <b>Reset</b> restores the original pattern.</p>
    <p>Tap the tempo to type a speed from 40 to 180 BPM. When you leave a beat, your edits and tempo stay on this device.</p>
  </dialog>
  <dialog id="picker"><div class="helphead"><h2>Copy a lesson</h2><button class="round" id="close-picker" aria-label="Close lessons">${icon('X')}</button></div>
    <p>Choose a starting beat. Your lesson stays as it is.</p><div id="choices"></div>
  </dialog>
  <dialog id="remove"><h2>Delete saved beat?</h2><p id="delete-name"></p>
    <form method="dialog"><button value="cancel" class="pop">Cancel</button><button value="delete" class="pop">Delete</button></form>
  </dialog>
  <div id="notice" role="status" aria-live="polite"></div>`

function navigate(to) {
  stop()
  const from = page
  page = to
  if (inLab()) {
    combined = false
    loadLab()
  } else if (from === 'BeatLab') {
    loadLesson()
  }
  for (const button of $$('nav button')) {
    if (button.dataset.nav === page) button.setAttribute('aria-current', 'page')
    else button.removeAttribute('aria-current')
  }
  if (page === 'Practice' || inLab()) practice()
  else library()
  window.scrollTo(0, 0)
}

function loadLesson() {
  combined = false
  part = 0
  beat = beatsById.get(lessonId)
  rows = pattern(lessonId)
  bpm = settings[lessonId] ?? beat.bpm
  muted = tracks.map(() => false)
  idea = 0
}
function select(id) {
  stop()
  lessonId = id
  loadLesson()
  navigate('Practice')
  persist()
}

function stepBeat(direction) {
  const next = (beats.indexOf(beat) + direction + beats.length) % beats.length
  select(beats[next].id)
}

// Deal each beat once per round, without repeating the current beat at a boundary.
const dealt = new Set()
function surprise() {
  const pool = beats.filter(b => b !== beat && (level < 0 || b.level === level))
  if (!pool.length) return
  let choices = pool.filter(b => !dealt.has(b.id))
  if (!choices.length) {
    dealt.clear()
    choices = pool
  }
  const pick = choices[Math.floor(Math.random() * choices.length)]
  dealt.add(pick.id)
  select(pick.id)
}

function rockTools() {
  if (![rock.groove, rock.fill].includes(beat.id)) return ''
  const current = combined ? 'both' : beat.id === rock.groove ? 'groove' : 'fill'
  return `<div class="rock-tools">
    <div class="rock-modes" role="group" aria-label="Rock practice">
      ${[['groove','Beat only'],['fill','Fill bar'],['both','3 bars + fill']].map(([key,name]) =>
        `<button data-rock="${key}" aria-pressed="${current === key}">${name}</button>`).join('')}
    </div>
    ${combined ? `<div class="phrase" aria-label="Bar order">${['Beat','Beat','Beat','Fill'].map((name,i)=>
      `<span data-part="${i}">${name}</span>`).join('')}</div>` : ''}
  </div>`
}

function chooseRock(choice) {
  const resume = playing
  stop()
  combined = choice === 'both'
  lessonId = choice === 'fill' ? rock.fill : rock.groove
  part = idea = 0
  beat = beatsById.get(lessonId)
  rows = pattern(lessonId)
  persist()
  practice()
  if (resume) toggle()
}

function displayPart(next) {
  const previous = displayed()
  part = next
  if (previous !== displayed()) {
    rows = pattern(displayed().id)
    $$('.lane .tile').forEach(el => { el.outerHTML = tile(Number(el.dataset.row), Number(el.dataset.step)) })
    updateHint()
  }
  $$('[data-part]').forEach((el,i)=>el.classList.toggle('current',i===part))
}

function loadLab() {
  beat = labBeat(lab.draft)
  rows = beat.rows
  bpm = beat.bpm
  muted = tracks.map(() => false)
}
function storeLab() {
  try {
    localStorage.setItem(labStorage, JSON.stringify(lab))
    return true
  } catch {
    announce('Storage unavailable. Keep this page open to keep your beats.')
    return false
  }
}
function labHeader() {
  return `<div class="title"><h1 id="name">BeatLab</h1></div>
    <p>Tap the grid to make your own beat.</p>
    <div class="lab-start">
      <button id="new-beat">${icon('Plus',17)}New beat</button>
      <button id="copy-lesson">${icon('BookOpen',17)}Copy a lesson</button>
    </div>`
}
function labTools() {
  return `<div class="lab-tools">
    <div class="grid-switch" role="group" aria-label="Grid spacing">
      ${Object.entries(grids).map(([size, label]) => `<button data-size="${size}" aria-pressed="${beat.size === Number(size)}">${label}</button>`).join('')}
    </div>
    <div class="name-row">
      <input id="lab-name" autocomplete="off" maxlength="40" spellcheck="false" placeholder="Name your beat" aria-label="Beat name">
      <button id="save-beat">${icon('Save',17)}<span></span></button>
    </div>
  </div>`
}
function labShelf() {
  return `<section class="shelf"><h2>My beats <span id="total"></span></h2>
    <div class="cards" id="my-beats"></div></section>`
}
function initLab() {
  const field = $('#lab-name')
  field.value = lab.draft.name
  field.addEventListener('input', () => {
    lab.update({name:field.value}, false)
    storeLab()
    updateLab()
  })
  field.addEventListener('keydown', e => {
    if (e.key === 'Enter') { field.blur(); $('#save-beat').click() }
  })
  $('#lab-actions').innerHTML = `<button id="undo">${icon('Undo2',17)}Undo</button><button id="clear-grid">${icon('Eraser',17)}Clear</button>`
  renderShelf()
}
function updateLab() {
  $('#save-beat').disabled = lab.empty || !lab.changed
  $('#save-beat span').textContent = lab.saved ? lab.changed ? 'Update' : 'Saved' : 'Save beat'
  $('#undo').disabled = !lab.history.length
  $('#clear-grid').disabled = lab.empty
  $('#hint').textContent = lab.empty ? 'Try a kick on 1 and a snare on 3.' : 'Hold a hit for more sounds.'
}
function renderShelf() {
  $('#total').textContent = lab.beats.length
  $('#my-beats').innerHTML = lab.beats.length ? lab.beats.map(entry => `
    <div class="card ${entry.id === lab.draft.id ? 'selected' : ''}">
      <button class="choose" data-load="${entry.id}">${thumbnail(entry,true)}
        <span class="details"><b></b><span>${entry.bpm} BPM · ${grids[entry.rows[0].length]}</span></span></button>
      <button class="round" data-duplicate="${entry.id}" title="Make a copy" aria-label="Make a copy">${icon('Copy',18)}</button>
      <button class="round" data-delete="${entry.id}" title="Delete saved beat" aria-label="Delete saved beat">${icon('Trash2',18)}</button>
    </div>`).join('') : '<p>Save your first beat to play it again here.</p>'
  $$('#my-beats .details b').forEach((name,i)=> { name.textContent = lab.beats[i].name })
}

function chooseLesson() {
  stop()
  const option = b => `<button data-remix="${b.id}">${thumbnail(b)}${b.name}</button>`
  $('#choices').innerHTML = `<h3>Last practiced</h3>${option(beatsById.get(lessonId))}` +
    chapters.map((title,i) => `<h3>${title}</h3>${beats.filter(b=>b.chapter===i).map(option).join('')}`).join('')
  $('#picker').showModal()
  $('#picker').scrollTop = 0
}

function refreshLab(reset = false) {
  const resume = playing && !reset
  const mix = muted
  stop()
  loadLab()
  if (!reset) muted = mix
  storeLab()
  practice()
  if (reset) window.scrollTo(0,0)
  if (resume) toggle()
}

function labClick(button) {
  const d = button.dataset
  if ('remix' in d) {
    const source = beatsById.get(Number(d.remix))
    lab.copy({name:source.name, rows:pattern(source.id), bpm:settings[source.id] ?? source.bpm})
    $('#picker').close()
    refreshLab(true)
    return true
  }
  if ('size' in d) {
    const size = Number(d.size)
    if (size !== beat.size) {
      lab.update({rows:resizeGrid(rows,size)})
      refreshLab()
    }
    return true
  }
  if ('load' in d || 'duplicate' in d || 'delete' in d) {
    const id = Number(d.load ?? d.duplicate ?? d.delete)
    const entry = lab.beats.find(item => item.id===id)
    if (!entry) return true
    if ('delete' in d) {
      const modal = $('#remove')
      $('#delete-name').textContent = 'Remove “' + entry.name + '” from My beats?'
      modal.returnValue = 'cancel'
      modal.onclose = () => {
        if (modal.returnValue !== 'delete') return
        lab.remove(entry.id)
        storeLab()
        renderShelf()
        updateLab()
      }
      modal.showModal()
      return true
    }
    if ('duplicate' in d) lab.copy(entry)
    else lab.update(entry)
    refreshLab(true)
    return true
  }
  switch (button.id) {
    case 'new-beat': lab.update(blank()); refreshLab(true); break
    case 'copy-lesson': chooseLesson(); break
    case 'close-picker': $('#picker').close(); break
    case 'undo': lab.undo(); refreshLab(); break
    case 'clear-grid': lab.update({rows:blankRows(beat.size)}); refreshLab(); break
    case 'save-beat':
      lab.save()
      if (storeLab()) announce('Saved in My beats')
      $('#lab-name').value = lab.draft.name
      renderShelf()
      updateLab()
      break
    default: return false
  }
  return true
}

function practice() {
  $('#main').classList.toggle('lab-page', inLab())
  $('#main').innerHTML = `
    <section class="hero" aria-labelledby="name">
      <img class="cat" src="${inLab() ? labCat : cat}" alt="">
      <div class="intro">
        ${inLab() ? labHeader() : `
        <div class="metadata"><span class="tag">Beat ${beat.number}</span>${difficulty(beat.level)}<span class="chapter">${chapters[beat.chapter]}</span></div>
        <div class="title"><h1 id="name">${beat.name}</h1>${heart(beat.id)}</div>
        <p>${combined ? 'Play three bars of Amp Check, then one bar of Stick Shift.' : beat.cue}</p>`}
        <div class="turn-cue" aria-hidden="true"><b></b>
          <div class="beats"><i></i><i></i><i></i><i></i></div>
        </div>
      </div>
    </section>
    <section class="studio" aria-label="Beat player">
      <div class="transport">
        <button id="play" class="play pop" aria-label="Play beat"></button>
        <div class="tempo" role="group" aria-label="Tempo">
          <button id="slower" class="round" aria-label="Slower by 5 BPM">${icon('Minus',19)}</button>
          <label class="speed" title="Type a tempo"><input id="bpm" type="text" inputmode="numeric" maxlength="3" value="${bpm}" aria-label="Tempo in beats per minute"><span>BPM</span></label>
          <button id="faster" class="round" aria-label="Faster by 5 BPM">${icon('Plus',19)}</button>
        </div>
        <button id="click" role="switch" class="click" aria-checked="${metronome}" aria-label="Metronome click" title="Metronome">
          ${icon('Metronome',21)}Click<span class="switch"></span>
        </button>
        <div class="modes" role="group" aria-label="Playback mode">
          <button data-turns="0" aria-pressed="${!turns}">${icon('Repeat2',20)}Loop</button>
          <button data-turns="1" aria-pressed="${turns}">${icon('ArrowLeftRight',19)}Take turns</button>
        </div>
      </div>
      ${inLab() ? labTools() : rockTools()}
      <div class="score d${beat.divisions}" style="--div:${beat.divisions}">
        <div class="lane counts">
          <div class="lane-head"><span id="status" aria-live="polite"></span></div>
          ${groups(step => `<span data-count="${step}" class="count ${step % beat.divisions ? 'sub' : ''}">${count(step,beat.divisions)}</span>`)}
        </div>
        ${tracks.map((track,i) => `
          <div class="lane ${track}${muted[i] ? ' muted' : ''}" data-track="${i}">
            <div class="lane-head">
              <button class="instrument" data-hear="${i}" aria-label="Hear ${labels[i]}" title="Hear ${labels[i]}">${drum(i)}<b>${labels[i]}</b></button>
              <button class="mute" data-mute="${i}">${speaker(i)}</button>
            </div>
            ${groups(step => tile(i, step))}
          </div>`).join('')}
      </div>
      <div class="under">
        <button id="guide">${icon('CircleHelp',17)}How to play</button>
        ${inLab() ? '<div id="lab-actions"></div>' : ''}
        <span id="hint"></span>
        <button id="reset" hidden>${icon('RotateCcw',15)}Reset</button>
      </div>
    </section>
    ${inLab() ? labShelf() : `<section class="below" aria-label="Practice ideas and navigation">
      <div class="tip">${bulb}<div><h2>Try this</h2><p id="idea"></p></div>
        <button class="round" id="refresh" title="Another idea" aria-label="Another practice idea">${icon('RefreshCw',17)}</button>
      </div>
      <div class="turn-page">
        <button id="prev" class="pop" aria-label="Previous beat" title="Previous beat">${icon('ArrowLeft',22)}</button>
        <button id="next" class="pop">Next beat ${icon('ArrowRight',20)}</button>
      </div>
    </section>`}`
  updatePlay()
  if (inLab()) initLab()
  else showIdea()
  updateHint()
  setTempo(bpm, false)
  tracks.forEach((_,i) => setSpeaker(i))
  const input = $('#bpm')
  input.addEventListener('focus', () => input.select())
  input.addEventListener('click', () => input.select())
  input.addEventListener('blur', () => setTempo(/^\d+$/.test(input.value) ? Number(input.value) : bpm))
  input.addEventListener('keydown', e => {
    if (e.key === 'Escape') input.value = bpm
    if (e.key === 'Enter' || e.key === 'Escape') input.blur()
    if (['ArrowUp','ArrowDown'].includes(e.key)) {
      e.preventDefault()
      setTempo(bpm + (e.key === 'ArrowUp' ? 1 : -1))
    }
  })
}

function groups(render) {
  return Array.from({ length:4 }, (_, n) =>
    '<div class="group">' + Array.from({ length:beat.divisions }, (_, j) =>
      render(n * beat.divisions + j)).join('') + '</div>').join('')
}
function tile(row, step) {
  const note = rows[row][step]
  const label = note === 'o' ? 'Open hi-hat' : note === 'g' ? 'Quiet snare' : labels[row]
  const sub = step % beat.divisions === 0 ? '' : ' ' + count(step,beat.divisions)
  const info = label + ', beat ' + (Math.floor(step / beat.divisions) + 1) + sub
  const extra = note === 'o' ? ' opened' : note === 'g' ? ' ghost' : ''
  return `<button class="tile${note === '.' ? '' : ' hit'}${extra}" aria-label="${info}" aria-pressed="${note !== '.'}" data-row="${row}" data-step="${step}">${note === '.' ? '' : row === 0 ? icon('X',27) : '<i></i>'}</button>`
}
function speaker(i) { return icon(muted[i] ? 'VolumeX' : 'Volume2', 18) }
function setSpeaker(i) {
  const el = $('[data-mute="' + i + '"]')
  el.title = (muted[i] ? 'Unmute ' : 'Mute ') + labels[i]
  el.setAttribute('aria-label', el.title)
  el.setAttribute('aria-pressed', String(muted[i]))
  el.innerHTML = speaker(i)
  $('[data-track="' + i + '"]').classList.toggle('muted', muted[i])
}
function showIdea() {
  const first = combined ? 'Let a partner play the first three bars. Jump in for the fill, then swap.' : beat.idea
  $('#idea').textContent = idea === 0 ? first : ideas[(idea - 1 + beat.id) % ideas.length]
}
function updateHint() {
  if (inLab()) return updateLab()
  const dirty = !!drafts[displayed().id]
  $('#reset').hidden = !dirty
  $('#hint').textContent = dirty ? 'Your version' : turns ?
    'Listen for one bar, then play one back.' : 'Tap a square to change the beat.'
  $('#hint').classList.toggle('edited', dirty)
}

function edit(button, extend) {
  const row = Number(button.dataset.row), step = Number(button.dataset.step)
  const focus = button === document.activeElement && button.matches(':focus-visible')
  rows = changeHit(rows, row, step, extend)
  const note = rows[row][step]
  if (!playing && note !== '.') player.audition(row, note).catch(audioError)
  if (inLab()) {
    lab.update({rows})
    storeLab()
  } else {
    const bar = displayed()
    if (rows.every((line, i) => line === bar.rows[i])) delete drafts[bar.id]
    else drafts[bar.id] = rows
    persist()
  }
  button.outerHTML = tile(row,step)
  const next = $('[data-row="' + row + '"][data-step="' + step + '"]')
  if (active === step) next.classList.add('on')
  if (focus) next.focus({ preventScroll: true })
  updateHint()
}
function setTempo(value, save = true) {
  bpm = Math.max(40, Math.min(180, Math.round(value)))
  $('#bpm').value = bpm
  $('#faster').disabled = bpm === 180
  $('#slower').disabled = bpm === 40
  if (save && inLab()) {
    lab.update({bpm}, false)
    storeLab()
    updateLab()
  } else if (save) { settings[beat.id] = bpm; persist() }
}
function cue(reply, step) {
  const show = playing && (turns || combined)
  $('.hero').classList.toggle('trading', show)
  $('.hero').classList.toggle('answer', show && (reply || (combined && part === 3 && !turns)))
  if (show) {
    const el = $('.turn-cue b')
    const text = turns ? (reply ? 'Your turn!' : 'Listen…') : ['Bar 1', 'Bar 2', 'Fill next!', 'Fill!'][part]
    if (el.textContent !== text) el.textContent = text
    $$('.beats i').forEach((dot, i) => dot.classList.toggle('off', i > Math.floor(step / beat.divisions)))
  }
}

function paint({step, reply, part: nextPart}) {
  if (combined) displayPart(nextPart)
  if (turns || combined) cue(reply, step)
  active = step
  for (const el of $$('.score .on')) el.classList.remove('on')
  for (const el of $$('[data-count="' + step + '"],[data-step="' + step + '"]')) el.classList.add('on')
  $('.score').classList.toggle('reply', reply)
  const status = turns ? reply ? 'Your turn' : 'Listen' : 'Playing'
  if ($('#status').textContent !== status) $('#status').textContent = status
}

function updatePlay() {
  if (!$('#play')) return
  const label = playing ? 'Stop' : 'Play'
  $('#play').setAttribute('aria-label', label + ' beat')
  $('#play').innerHTML = icon(playing ? 'Square' : 'Play', 22, true) + label
  $('#play').classList.toggle('playing', playing)
  if (combined) displayPart(0)
  cue(false, 0)
  if (!playing) {
    $('#status').textContent = turns ? '1 bar each' : 'Count'
    $('.score').classList.remove('reply')
    for (const el of $$('.score .on')) el.classList.remove('on')
  }
}
function stop() {
  player.stop()
  playing = false
  active = null
  updatePlay()
}
function audioError() {
  stop()
  announce('Audio could not start. Try opening Beatbook in Safari or Chrome.')
}
function toggle() {
  if (playing) return stop()
  playing = true
  if (inLab() && lab.empty && !metronome) announce('Tap a square to add your first sound.')
  updatePlay()
  player.start(summary, paint).catch(audioError)
}
function mode(next) {
  if (turns === next) return
  turns = next
  $$('[data-turns]').forEach(el => el.setAttribute('aria-pressed', (el.dataset.turns === '1') === turns))
  updateHint()
  updatePlay()
  if (playing) { active = null; player.start(summary, paint).catch(audioError) }
}

function thumbnail(b, custom = false) {
  return `<span class="mini" aria-hidden="true">${(custom ? b.rows : drafts[b.id] || b.rows).map((row, r) =>
    `<span class="${tracks[r]}">${[...row].map(n => `<i class="${n === '.' ? '' : 'mark'}"></i>`).join('')}</span>`).join('')}</span>`
}
function library() {
  $('#main').classList.remove('lab-page')
  const liked = page === 'Favorites'
  const visible = beats.filter(b => liked ? favorites.has(b.id) : level < 0 || level === b.level)
  $('#main').innerHTML = `
  <section class="catalog">
    <div class="bookhead"><h1>${page}</h1>
      ${liked ? '' : `<div class="filters" role="group" aria-label="Difficulty">
      ${['All beats',...levels].map((name,i) =>
        `<button data-level="${i-1}" aria-pressed="${level === i-1}">${name}</button>`).join('')}</div>`}
    </div>
    ${!visible.length ? `<div class="empty"><img src="${cat}" alt="">
      <h2>Keep your favorite beats here</h2><p>Tap the heart next to any beat to save it on this device.</p>
      <button class="pop" data-nav="Beat library">Explore beats ${icon('ArrowRight')}</button></div>` : ''}
    ${chapters.map((title, index) => {
      const inSection = visible.filter(b => b.chapter === index)
      if (!inSection.length) return ''
      return `<section class="chapter-group"><div class="chapter-head"><h2>${title}</h2>${difficulty(inSection[0].level)}</div>
        <div class="cards">${inSection.map(b =>
          `<div class="card${b === beat ? ' selected' : ''}">
            <button class="choose" data-id="${b.id}">
              <span class="num">${b.number}</span>${thumbnail(b)}
              <span class="details"><b>${b.name}</b><span>${settings[b.id] ?? b.bpm} BPM${drafts[b.id] ? ' · Your version' : ''}</span></span>
            </button>${heart(b.id)}
          </div>`).join('')}</div></section>`
    }).join('')}
  </section>`
}

function saveBeat(id) {
  if (favorites.has(id)) favorites.delete(id)
  else favorites.add(id)
  persist()
  const selector = '[data-save="' + id + '"]'
  const focus = $(selector).matches(':focus-visible')
  if (page === 'Favorites') library()
  else $(selector).outerHTML = heart(id)
  if (focus) ($(selector) ?? $('.choose') ?? $('nav [aria-current]')).focus({preventScroll:true})
}

document.addEventListener('click', event => {
  const b = event.target.closest('button')
  if (!b || b.disabled) return
  const data = b.dataset
  if ('nav' in data) return navigate(data.nav)
  if ('rock' in data) return chooseRock(data.rock)
  if (inLab() && labClick(b)) return
  if ('save' in data) return saveBeat(Number(data.save))
  if ('level' in data) {
    const nextLevel = Number(data.level)
    if (level !== nextLevel) dealt.clear()
    level = nextLevel
    $('#surprise').title = level < 0 ? 'Choose from all beats' : 'Choose a random ' + levels[level].toLowerCase() + ' beat'
    const focus = b.matches(':focus-visible')
    library()
    if (focus) $('[data-level="' + level + '"]').focus()
    return
  }
  if ('id' in data) return select(Number(data.id))
  if ('turns' in data) return mode(data.turns === '1')
  if ('mute' in data) {
    muted[data.mute] = !muted[data.mute]
    return setSpeaker(data.mute)
  }
  if ('hear' in data) return player.audition(Number(data.hear)).catch(audioError)
  if ('step' in data) {
    if (suppressClick === b) { suppressClick = null; return }
    return edit(b, event.shiftKey)
  }
  switch (b.id) {
    case 'play': toggle(); break
    case 'slower': setTempo(bpm - 5); break
    case 'faster': setTempo(bpm + 5); break
    case 'click':
      metronome = !metronome
      b.setAttribute('aria-checked', metronome)
      break
    case 'prev': stepBeat(-1); break
    case 'next': stepBeat(1); break
    case 'surprise': surprise(); break
    case 'guide': $('#help').showModal(); break
    case 'close': $('#help').close(); break
    case 'reset': {
      rows = displayed().rows
      delete drafts[displayed().id]
      persist()
      $$('.lane .tile').forEach(el => { el.outerHTML = tile(Number(el.dataset.row), Number(el.dataset.step)) })
      updateHint()
      break
    }
    case 'refresh': idea = (idea+1) % (ideas.length + 1); showIdea(); break
  }
})
document.addEventListener('keydown', event => {
  if ((page !== 'Practice' && !inLab()) || $('dialog[open]') || event.target.matches('input,button') ||
      event.repeat || event.metaKey || event.ctrlKey || event.altKey) return
  if (event.code === 'Space') { event.preventDefault(); toggle() }
  if (inLab()) return
  if (event.code === 'ArrowRight') $('#next').click()
  if (event.code === 'ArrowLeft') $('#prev').click()
})

// A hold is optional. Normal hits always toggle with a single tap.
document.addEventListener('pointerdown', event => {
  clearTimeout(hold)
  longHit = suppressClick = null
  const b = event.target.closest('button.tile')
  if (!b || event.button !== 0) return
  hold = setTimeout(() => { longHit = b; b.classList.add('hold') }, 450)
})
document.addEventListener('pointerup', event => {
  clearTimeout(hold)
  if (longHit && longHit.isConnected) {
    const b = longHit
    b.classList.remove('hold')
    if (event.target.closest('button') === b) {
      suppressClick = b
      edit(b, true)
    }
    longHit = null
  }
})
document.addEventListener('pointercancel', () => {
  clearTimeout(hold)
  longHit?.classList.remove('hold')
  longHit = null
})
document.addEventListener('contextmenu', e => { if (e.target.closest('button.tile')) e.preventDefault() })
document.addEventListener('visibilitychange', () => { if (document.hidden) stop() })
window.addEventListener('pagehide', stop)
function openLink() {
  const link = location.hash.slice(1)
  const match = beats.find(b => b.name.toLowerCase().replaceAll(' ', '-') === link)
  if (match) select(match.id)
  else if (link === 'beatlab') navigate('BeatLab')
  else select(lessonId)
  if (link) {
    try { history.replaceState(null, '', location.href.split('#')[0]) } catch {}
  }
}
window.addEventListener('hashchange', openLink)
openLink()

async function enableOffline() {
  if (!['http:', 'https:'].includes(location.protocol) || !isSecureContext || !('serviceWorker' in navigator)) return
  const standalone = navigator.standalone || matchMedia('(display-mode: standalone)').matches
  const firstVisit = !navigator.serviceWorker.controller
  const status = $('#offline-state')
  $('#offline-help').hidden = false
  $('#install-tip').hidden = standalone
  status.textContent = 'Saving for offline use…'
  try {
    // An existing worker can be ready even if the device is already offline.
    const base = new URL('./', location.href).href
    const registration = await navigator.serviceWorker.register('./sw.js', {scope:'./',updateViaCache:'none'})
    if (!registration.active && registration.installing) {
      const worker = registration.installing
      await new Promise((resolve,reject) => {
        function check() {
          if (worker.state === 'activated') resolve()
          if (worker.state === 'redundant') reject()
        }
        worker.addEventListener('statechange',check)
        check()
      })
    }
    const ready = await navigator.serviceWorker.ready
    if (ready.scope !== base || !await caches.match(base + 'index.html')) throw new Error('Offline copy unavailable')
    status.textContent = 'Ready offline'
    if (firstVisit || standalone) announce('Ready offline')
  } catch {
    status.textContent = 'Reconnect and reopen Beatbook to set up offline play.'
    if (standalone) announce(status.textContent)
  }
}
enableOffline()
