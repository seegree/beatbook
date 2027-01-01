import { Play, Square, Volume2, VolumeX, BookOpen, Dices, Heart, Metronome, AudioLines, ArrowRight, ArrowLeft, ArrowLeftRight, Repeat2, Minus, Plus, RotateCcw, X, RefreshCw, CircleHelp, FlaskConical, Undo2, Trash2, Save, Copy, FolderOpen, Eraser, Music2 } from 'lucide'

const icons = { Play, Square, Volume2, VolumeX, BookOpen, Dices, Heart, Metronome, AudioLines, ArrowRight, ArrowLeft, ArrowLeftRight, Repeat2, Minus, Plus, RotateCcw, X, RefreshCw, CircleHelp, FlaskConical, Undo2, Trash2, Save, Copy, FolderOpen, Eraser, Music2 }
export function icon(name, size = 20, filled = false) {
  const content = icons[name].map(([tag, attrs]) =>
    '<' + tag + ' ' + Object.entries(attrs).map(([k, v]) => k + '="' + v + '"').join(' ') + '/>').join('')
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${content}</svg>`
}

const drawings = [
  `<path d="M19 3h6m-3 1v35m-7 0h14m-12-4 5-9 5 9" />
  <path fill="var(--hat)" d="M2 17q5-4 14-6l3-3h6l3 3q8 1 14 6c-7 2-32 2-40 0Z"/>
  <path fill="var(--hat)" d="M2 21q20 2 40 0c-7 8-33 8-40 0Z"/>
  <path d="m8 14 6-1" stroke-width="1.2"/>`,
  `<g transform="rotate(-9 22 22)"><path d="M4 14v16c0 11 36 11 36 0V14" fill="var(--snare)"/>
    <path d="M4 17c0 10 36 10 36 0M4 27c0 10 36 10 36 0" stroke-width="1.7"/>
    <ellipse cx="22" cy="14" rx="18" ry="6" fill="#fffbef"/>
    <path d="M9 22v10m7-8v10m12-10v10m7-12v10" stroke-width="2.5"/>
    <path d="M7 25h4m3 2h4m8 0h4m3-2h4M11 13l7-1" stroke-width="1.5"/></g>`,
  `<path d="m7 30-4 9h3m29-9 5 9h-3"/>
  <path d="M24 37H18a16 16 0 1 1 0-32h6" fill="var(--kick)"/>
  <path d="M6 11h9M3 17h8M3 25h8M7 32h9" stroke-width="1.7"/>
  <ellipse cx="24" cy="21" rx="16" ry="16" fill="var(--kick)"/>
  <ellipse cx="24" cy="21" rx="12.6" ry="12.6" fill="#fffdf3" stroke-width="1.7"/>
  <circle cx="29" cy="26" r="2.6" fill="currentColor" stroke="none"/>
  <path d="M21 37h6v3h-6zM19 13l-3 3" stroke-width="1.5"/>`
]

export function drum(i) {
  return `<svg aria-hidden="true" width="42" height="42" viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${drawings[i]}</svg>`
}
export const bulb = `<svg viewBox="0 0 48 48" width="42" height="42" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" aria-hidden="true">
<g transform="rotate(-14 24 24)">
<path d="M17 33c0-5-6-6-6-14a13 13 0 0 1 26 0c0 8-6 9-6 14Z" fill="#ffda50"/>
<path d="M22 33v-8l-4-5 6 2 6-2-4 5v8m-8 4h12m-10 4h8m-6 3h4M3 18l3 1M7 6l2 3m36 9-3 1M41 6l-2 3M24 0v2"/>
<path d="M16 16q1-4 6-5" stroke="white"/></g></svg>`
