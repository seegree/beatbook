import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Lab, blank, blankRows, resizeGrid } from '../src/lab.js'
import { beats, changeHit } from '../src/beats.js'

test('undo restores notes without losing the name, tempo, or saved beat',()=>{
  const lab = new Lab()
  lab.update({rows:changeHit(lab.draft.rows,2,0)})
  lab.update({name:'My first beat',bpm:95},false)
  lab.save()
  lab.undo()
  assert.equal(lab.empty,true)
  assert.equal(lab.draft.name,'My first beat')
  assert.equal(lab.draft.bpm,95)
  assert.equal(lab.draft.id,1)
  assert.equal(lab.saved.rows[2],'x.......')
})
test('remixing a lesson and opening a new grid leaves the source and saved beats intact',()=>{
  const lab = new Lab()
  lab.copy(beats[0])
  lab.save()
  lab.update({rows:blankRows(8)})
  assert.equal(lab.empty,true)
  assert.deepEqual(lab.saved.rows,beats[0].rows)
  lab.update(blank())
  lab.undo()
  assert.equal(lab.draft.id,1)
  const restored = new Lab(JSON.parse(JSON.stringify(lab)))
  assert.deepEqual(restored.draft,lab.draft)
  assert.deepEqual(restored.beats,lab.beats)
  restored.remove(1)
  assert.equal(restored.draft.id,null)
  assert.equal(restored.beats.length,0)
})
test('moving between subdivisions keeps whole counts and undo restores merged hits',()=>{
  const lab = new Lab()
  lab.copy(beats[28])
  const start = lab.draft.rows
  lab.update({rows:resizeGrid(start,8)})
  assert.equal(lab.draft.rows[0],'xxxxxxxx')
  assert.equal(lab.draft.rows[1],'..x...x.')
  lab.undo()
  assert.deepEqual(lab.draft.rows,start)
  assert.deepEqual(resizeGrid(resizeGrid(beats[0].rows,16),8),beats[0].rows)
})
test('BeatLab ignores invalid local entries',()=>{
  const lab = new Lab({beats:[{},null,blank()], draft:{name:'Bad grid',rows:['..']}})
  assert.deepEqual(lab.beats,[])
  assert.deepEqual(lab.draft,blank())
})
