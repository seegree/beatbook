import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {mkdir, writeFile} from 'node:fs/promises'
import {beats} from '../src/beats.js'
await mkdir('.test-output', {recursive:true})
const browser = await chromium.launch({channel:'chrome',headless:true})
try {
  const page = await browser.newPage({viewport:{width:1280,height:768}, hasTouch:true})
  page.setDefaultTimeout(5500)
  const errors = []
  page.on('pageerror',e=>{ errors.push(e.message); console.error(e) })
  // Observe sound events without reading the microphone or relying on wall clock timers.
  await page.addInitScript(() => {
    window.hits = []
    window.ticks = []
    const start = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function(t,...rest) {
      window.hits.push({time:t,duration:this.buffer.duration})
      return start.call(this,t,...rest)
    }
    const click = OscillatorNode.prototype.start
    OscillatorNode.prototype.start = function(t,...rest) {
      window.ticks.push(t)
      return click.call(this,t,...rest)
    }
    const connect = AudioNode.prototype.connect
    AudioNode.prototype.connect = function(target,...rest) {
      if (target === this.context.destination && !window.rec) {
        const stream = this.context.createMediaStreamDestination()
        window.rec = new MediaRecorder(stream.stream)
        window.rec.ondataavailable = async e => {
          window.recording = Array.from(new Uint8Array(await e.data.arrayBuffer()))
        }
        window.rec.start()
        connect.call(this,stream)
      }
      return connect.call(this,target,...rest)
    }
  })
  await page.goto(new URL('../index.html',import.meta.url).href)
  await page.evaluate(()=>document.fonts.ready)
  const $ = selector => page.locator(selector)
  const tap = selector => $(selector).tap()
  const shot = name => page.screenshot({path:'.test-output/'+name+'.png',fullPage:true})
  await shot('laptop')
  await page.setViewportSize({width:390,height:844})
  await page.waitForTimeout(220)
  assert.equal(await $('header').count(),1)
  await page.screenshot({path:'.test-output/mobile.png'})
  const firstHat = '[data-row="0"][data-step="0"]'
  const hatBox = await $(firstHat).boundingBox()
  await page.mouse.move(hatBox.x+10,hatBox.y+10)
  await page.mouse.down()
  await page.waitForTimeout(520)
  await page.mouse.up()
  assert.ok(await $(firstHat).evaluate(el=>el.classList.contains('opened')))
  await tap('#reset')
  await page.setViewportSize({width:1280,height:768})
  await page.reload()
  assert.equal(await $('.tile[data-row]').count(), 24)
  await tap('#play')
  await page.waitForFunction(()=>window.hits.length>=14)
  await tap('#play')
  const notes=await page.evaluate(()=>window.hits)
  assert.ok(notes[0].duration > .12 && notes[0].duration < .18)
  assert.ok(notes[1].duration > .31)
  assert.equal(notes[0].time,notes[1].time)
  assert.ok(Math.abs(notes[12].time - notes[0].time - 3)<1e-8)
  await page.evaluate(()=>rec.stop())
  await page.waitForFunction(()=>window.recording)
  await writeFile('.test-output/demo.webm',Buffer.from(await page.evaluate(()=>recording)))
  console.log('Eight hats, two snares, two kicks, 3 s bar at 80 BPM')
  await tap('#faster')
  assert.equal(await $('#bpm').inputValue(),'85')
  await $('#bpm').fill('120')
  await $('#bpm').press('Enter')
  await tap('#click')
  await tap('[data-turns="1"]')
  await tap('[data-mute="0"]')
  await page.evaluate(()=>{window.hits=[];window.ticks=[]})
  await tap('#play')
  await page.waitForSelector('.hero.answer').catch(async err => {
    await shot('failed')
    console.log(await page.evaluate(()=>[document.querySelector('.hero').className,window.ticks,window.hits,document.querySelector('#status').innerText,document.querySelector('#notice').innerText]))
    throw err
  })
  await shot('turn')
  assert.equal(await $('.turn-cue b').innerText(),'Your turn!')
  await page.waitForFunction(()=>ticks.length>=9)
  await tap('#play')
  const {hits,ticks}=await page.evaluate(()=>({hits,ticks}))
  assert.deepEqual(hits.slice(0,5).map(n=>Math.round(1000*(n.time-hits[0].time))), [0,500,1000,1500,4000])
  assert.ok(Math.abs(ticks[8]-ticks[0]-4)<1e-8)
  console.log('Muted part is silent, drums rest in reply bar, click continues')
  await tap('#guide')
  await tap('#close')
  await tap('[data-row="2"][data-step="1"]')
  await tap('[data-save="0"]')
  await page.reload()
  assert.equal(await $('#bpm').inputValue(),'120')
  assert.equal(await $('[data-row="2"][data-step="1"]').getAttribute('aria-pressed'),'true')
  assert.equal(await $('[data-save="0"]').getAttribute('aria-pressed'),'true')
  await tap('#reset')
  await tap('[data-nav="Favorites"]')
  assert.equal(await $('.choose').count(),1)
  await tap('.favorite')
  assert.equal(await $('.choose').count(),0)
  await tap('.empty button')
  await tap('[data-level="0"]')
  const easy = beats.filter(b=>b.level===0).map(b=>b.name)
  assert.equal(await $('.choose').count(),easy.length)
  await shot('beginners')
  const shuffle = await page.evaluate(length=>{
    const result = []
    for (let i=0; i<2*length; i++) {
      document.querySelector('#surprise').click()
      result.push(document.querySelector('#name').textContent)
    }
    return result
  }, easy.length)
  assert.deepEqual(new Set(shuffle.slice(0,easy.length)),new Set(easy))
  assert.deepEqual(new Set(shuffle.slice(easy.length)),new Set(easy))
  assert.ok(shuffle.every((name,i)=>name!==shuffle[i-1]))
  await tap('nav [data-nav="Beat library"]')
  await tap('[data-id="26"]')
  await page.setViewportSize({width:390,height:844})
  await page.waitForTimeout(150)
  await shot('freeze')
  await tap('#play')
  await page.waitForFunction(()=>document.querySelector('[data-count="6"].on'))
  assert.equal(await $('[data-step="6"].hit,[data-step="7"].hit').count(),0)
  await tap('#play')
  await page.setViewportSize({width:1280,height:768})
  await tap('nav [data-nav="Beat library"]')
  await tap('[data-id="39"]')
  await tap('#next')
  assert.equal(await $('#name').innerText(),'Upbeats')
  await tap('#prev')
  assert.equal(await $('#name').innerText(),'Stick Shift')
  await tap('nav [data-nav="Beat library"]')
  await tap('[data-level="2"]')
  assert.equal(await $('.choose').count(),8)
  await tap('[data-id="23"]')
  assert.equal(await $('[data-row]').count(),48)
  await tap('#play')
  await page.waitForFunction(()=>window.hits.some(note=>note.duration>.4))
  await tap('#play')
  assert.ok(await $('.ghost').count()>0)
  await tap('#next')
  assert.equal(await $('#name').innerText(),beats[0].name)
  await tap('#surprise')
  assert.notEqual(await $('#name').innerText(),beats[0].name)
  await page.evaluate(()=>localStorage.setItem('beatbook-v1', JSON.stringify({
    stars:[8,20], id:20, settings:{20:77}, drafts:{20:['x...............','....x.......x...','x.......x.......']}
  })))
  await page.reload()
  assert.equal(await $('#name').innerText(),'Deep Pocket')
  assert.equal(await $('#bpm').inputValue(),'77')
  assert.equal(await $('[data-row="0"].hit').count(),1)
  await tap('[data-nav="Favorites"]')
  assert.deepEqual(await $('.details b').allTextContents(),['Upbeats','Deep Pocket'])
  console.log('Tempo, edits, old saves, difficulty shuffle, pauses and chapter navigation passed')
  for(const width of [320, 375, 390, 430, 540, 640, 681, 750, 794, 930, 1024, 1200, 1440]){
    await page.setViewportSize({width,height:width>680?760:815})
    const measurements = await page.evaluate(()=>{
      const get = s=>document.querySelector(s)
      const hit = s=>get(s).click()
      const box = s=>get(s).getBoundingClientRect()
      hit('nav [data-nav="Beat library"]')
      hit('[data-level="-1"]')
      const errors = []
      if(document.documentElement.scrollWidth>innerWidth) errors.push('library')
      const total = document.querySelectorAll('.choose').length
      hit('[data-id="0"]')
      for (let n=0;n<total;n++){
        if(document.documentElement.scrollWidth>innerWidth) errors.push('page '+n)
        if(box('.modes').right>box('.studio').right-2) errors.push('mode '+n)
        const tiles = [...document.querySelectorAll('button.tile')]
        if(tiles.at(-1).getBoundingClientRect().right>box('.studio').right) errors.push('tile '+n)
        if(box('#name').right>box('.hero').right) errors.push('title '+n)
        hit('#next')
      }
      return errors
    })
    assert.deepEqual(measurements, [], 'Layout width '+width+' '+measurements.join(','))
  }
  assert.deepEqual(errors,[])
  console.log('All '+beats.length+' beats at 13 screen widths passed')
} finally {
  await browser.close()
}
