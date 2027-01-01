import test from 'node:test'
import assert from 'node:assert/strict'
import {beats, beatsById, chapters, count, changeHit, validRows} from '../src/beats.js'

test('the book contains ten chapters of distinct, playable bars', () => {
  assert.equal(beats.length, 40)
  assert.equal(chapters.length, 10)
  assert.equal(beatsById.size, beats.length)
  assert.deepEqual([0,1,2].map(level=>beats.filter(b=>b.level===level).length),[24,8,8])
  assert.equal(new Set(beats.map(b => b.rows.join('/'))).size, beats.length)
  assert.equal(new Set(beats.map(b => b.name)).size, beats.length)
  for (const beat of beats) {
    assert.ok(validRows(beat.rows, beat), beat.name)
    assert.ok([2, 3, 4].includes(beat.divisions))
    assert.ok(beat.bpm >= 40 && beat.bpm <= 180)
    assert.ok(beat.cue && beat.idea)
    for (let i=0;i<4;i++) assert.equal(count(i*beat.divisions,beat.divisions), String(i+1))
  }
  chapters.forEach((_,idx) => assert.equal(beats.filter(b=>b.chapter===idx).length,4))
})
test('beginner choices stay in eighths with distinct sounds and teaching ideas', () => {
  const easy = beats.filter(b=>b.level===0)
  assert.ok(easy.every(b=>b.divisions===2 && b.rows.every(row=>/^[x.]+$/.test(row))))
  assert.equal(new Set(easy.map(b=>b.idea)).size, easy.length)
  assert.ok(new Set(easy.map(b=>b.rows[0])).size >= 8)
  assert.ok(new Set(easy.map(b=>b.rows[1])).size >= 8)
})
test('reading order can change without moving saved versions to another pattern', () => {
  assert.deepEqual(beats.map(b=>Number(b.number)),beats.map((_,i)=>i+1))
  assert.equal(beatsById.get(8).name,'Upbeats')
  assert.equal(beatsById.get(20).name,'Deep Pocket')
  assert.equal(beatsById.get(23).name,'Funk Relay')
})
test('tapping toggles a hit and holding can make an open hat or a quiet snare', () => {
  const first = beats[0], {rows} = first
  const changed = changeHit(rows, 2, 1)
  assert.equal(changed[2][1], 'x')
  assert.deepEqual(changeHit(changed,2,1), rows)
  assert.equal(changeHit(rows, 0, 1, true)[0][1], 'o')
  assert.equal(changeHit(rows, 1, 2, true)[1][2], 'g')
  assert.equal(validRows([rows[0],rows[1],'gggggggg'],first),false)
  assert.equal(validRows(null, first),false)
})
test('the grid counts eighths, triplets, and sixteenths', () => {
  assert.equal([0,1,2,3].map(i => count(i,2)).join(' '),'1 & 2 &')
  assert.equal([0,1,2,3].map(i => count(i,3)).join(' '),'1 trip let 2')
  assert.equal([0,1,2,3].map(i => count(i,4)).join(' '),'1 e & a')
})
