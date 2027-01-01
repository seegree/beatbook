import { validRows } from './beats.js'

export const labStorage = 'beatbook-lab-v1'
export const grids = {8: '8ths', 12: 'Triplets', 16: '16ths'}
export const blankRows = size => Array(3).fill('.'.repeat(size))
export const blank = () => ({ id: null, name: '', bpm: 80, rows: blankRows(8) })

export function labBeat(entry) {
  const size = entry.rows[0].length
  return { ...entry, size, divisions: size / 4 }
}

function valid(entry) {
  const size = entry?.rows?.[0]?.length
  return [8,12,16].includes(size) && validRows(entry.rows,{size}) &&
    typeof entry.name === 'string' && entry.name.length <= 40 &&
    Number.isInteger(entry.bpm) && entry.bpm >= 40 && entry.bpm <= 180 &&
    (entry.id === null || Number.isSafeInteger(entry.id) && entry.id > 0)
}

// Anchor the numbered counts and place other hits on the nearest subdivision.
// The undo stack keeps the original pattern if two hits land on the same square.
export function resizeGrid(rows, size) {
  return rows.map(row => {
    const out = Array(size).fill('.')
    const before = row.length / 4, after = size / 4
    for (let i = 0; i < row.length; i++) {
      if (row[i] === '.') continue
      const sub = Math.min(after - 1, Math.round((i % before) * after / before))
      const pos = Math.floor(i / before) * after + sub
      if (out[pos] === '.') out[pos] = row[i]
    }
    return out.join('')
  })
}

export class Lab {
  constructor(data) {
    this.beats = Array.isArray(data?.beats) ? data.beats.filter(item => valid(item) && item.id !== null) : []
    this.draft = valid(data?.draft) ? data.draft : blank()
    this.history = []
    this.next = this.beats.reduce((id,item) => Math.max(id, item.id+1), 1)
  }
  get empty() { return !this.draft.rows.some(row=>/[^.]/.test(row)) }
  get saved() { return this.beats.find(item => item.id === this.draft.id) }
  get changed() {
    const original = this.saved
    return !original || original.name !== this.draft.name || original.bpm !== this.draft.bpm ||
      original.rows.some((row,i)=>row !== this.draft.rows[i])
  }
  update(patch, record = true) {
    if (record) {
      // Grid edits should never undo a later name, tempo or save operation.
      // Opening another project also keeps the previous draft within reach.
      this.history.push('id' in patch ? this.draft : {rows: this.draft.rows})
      if (this.history.length > 60) this.history.shift()
    }
    this.draft = { ...this.draft, ...patch }
  }
  undo() {
    if (this.history.length) this.draft = {...this.draft, ...this.history.pop()}
  }
  copy(entry) {
    this.update({id:null, name:(entry.name + ' remix').slice(0,40), rows:[...entry.rows], bpm:entry.bpm})
  }
  save() {
    if (this.empty) return
    const id = this.saved?.id ?? this.next++
    const name = this.draft.name.trim() || 'My beat ' + id
    this.draft = {...this.draft, id, name}
    this.beats = [this.draft, ...this.beats.filter(b => b.id !== id)]
  }
  remove(id) {
    this.beats = this.beats.filter(b => b.id !== id)
    if (this.draft.id === id) this.draft = {...this.draft, id: null}
    this.history = this.history.filter(b=>b.id!==id)
  }
  toJSON() { return {draft:this.draft, beats:this.beats} }
}
