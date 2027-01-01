import hat from '../assets/kit/hat.wav'
import open from '../assets/kit/open.wav'
import snare from '../assets/kit/snare.wav'
import kick from '../assets/kit/kick.wav'
import { tracks } from './beats.js'

// The audio hardware's clock is the timekeeper. The UI follows scheduled notes.
const samples = { hat, open, snare, kick }
const levels = { hat: .48, open: .36, snare: .75, kick: .94 }
let context, master, buffers, loading
let generation = 0
const sources = new Set()

async function ready() {
  if (!context) {
    context = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' })
    master = context.createGain()
    master.gain.value = .65
    master.connect(context.destination)
  }
  const start = context.state === 'running' ? Promise.resolve() : context.resume()
  if (!loading) {
    loading = Promise.all(Object.entries(samples).map(async ([name, url]) => {
      const raw = Uint8Array.from(atob(url.split(',')[1]), char => char.charCodeAt(0))
      return [name, await context.decodeAudioData(raw.buffer)]
    })).then(pairs => { buffers = Object.fromEntries(pairs) }).catch(error => { loading = null; throw error })
  }
  await Promise.all([start, loading])
}

function route(source, gain) {
  source.connect(gain).connect(master)
  sources.add(source)
  source.onended = () => {
    sources.delete(source)
    source.disconnect()
    gain.disconnect()
  }
}

function strike(track, note, time, light) {
  const name = note === 'o' ? 'open' : track
  const source = context.createBufferSource()
  source.buffer = buffers[name]
  source.playbackRate.value = name === 'snare' ? (note === 'g' ? .91 : .94) : name === 'open' ? .9 : 1
  const gain = context.createGain()
  gain.gain.value = levels[name] * (note === 'g' ? .25 : light ? .67 : 1)
  route(source, gain)
  source.start(time)
  return gain
}

function click(time, downbeat) {
  const source = context.createOscillator()
  source.frequency.value = downbeat ? 1450 : 1010
  const gain = context.createGain()
  gain.gain.setValueAtTime(.0001, time)
  gain.gain.exponentialRampToValueAtTime(downbeat ? .27 : .2, time + .0015)
  gain.gain.exponentialRampToValueAtTime(.0001, time + .053)
  route(source, gain)
  source.start(time)
  source.stop(time + .06)
}

export async function audition(row, note = 'x') {
  const token = generation
  await ready()
  if (token === generation) strike(tracks[row], note, context.currentTime, false)
}

let timer, frame
export function stop() {
  generation++
  clearInterval(timer)
  cancelAnimationFrame(frame)
  for (const source of sources) source.stop()
  sources.clear()
}

export async function start(getState, paint) {
  stop()
  const token = generation
  await ready()
  if (generation !== token) return

  const events = []
  let next = context.currentTime + .045
  let index = 0
  let ringing
  function schedule() {
    const now = context.currentTime
    // After an interruption, start a fresh bar instead of playing missed hits.
    if (next < now - .06) {
      next = now + .03
      events.length = 0
      index = 0
    }
    const { beat, rows, bpm, muted, metronome, turns, sequence } = getState()
    while (next < now + .095) {
      const step = index % beat.size
      const bar = Math.floor(index / beat.size)
      const reply = turns && bar % 2 === 1
      // In Take turns, each example and its silent reply share a bar of the phrase.
      const part = sequence ? Math.floor(bar / (turns ? 2 : 1)) % sequence.length : 0
      const pattern = sequence ? sequence[part] : rows
      const quarter = step % beat.divisions === 0
      if (quarter && metronome) click(next, step === 0)
      if (!reply) {
        tracks.forEach((track, row) => {
          const note = pattern[row][step]
          if (muted[row] || note === '.') return
          if (row === 0 && ringing) {
            ringing.gain.setTargetAtTime(0, next, .006)
            ringing = null
          }
          const sound = strike(track, note, next, !quarter && row === 0)
          if (note === 'o') ringing = sound
        })
      }
      events.push({ step, reply, part, time: next })
      next += 60 / bpm / beat.divisions
      index++
    }
  }
  function draw() {
    let current
    const now = context.currentTime - Math.min(.25, context.outputLatency || 0)
    while (events[0]?.time <= now) current = events.shift()
    if (current) paint(current)
    frame = requestAnimationFrame(draw)
  }
  schedule()
  timer = setInterval(schedule, 22)
  draw()
}
