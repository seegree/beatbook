import { chromium, webkit, devices } from 'playwright'
import { readFile } from 'node:fs/promises'
import { once } from 'node:events'
import assert from 'node:assert/strict'
import { appServer } from '../server.mjs'

const html = await readFile(new URL('../index.html',import.meta.url))
for (const engine of process.argv.includes('--webkit') ? [webkit,chromium] : [chromium]) {
  const server = appServer(html)
  let url = process.env.BEATBOOK_URL
  if (!url) {
    server.listen(0,'127.0.0.1')
    await once(server,'listening')
    url = 'http://127.0.0.1:'+server.address().port+'/'
  }
  const browser=await engine.launch(engine===chromium ? {channel:'chrome'} : {})
  try {
    const context=await browser.newContext(devices['iPad Pro 11'])
    context.setDefaultTimeout(12000)
    await context.addInitScript(()=>{
      window.played=0
      const start=AudioBufferSourceNode.prototype.start
      AudioBufferSourceNode.prototype.start=function(...args){
        if(this.context.state==='running') window.played++
        return start.apply(this,args)
      }
    })
    let page=await context.newPage()
    const watch = p=>{
      p.on('pageerror',err=>console.log(err.message))
      p.on('requestfailed',r=>console.log(r.url().slice(0,100),r.failure()))
    }
    watch(page)
    const first = await page.goto(url)
    assert.ok((await first.body()).equals(html),'Expected current build')
    const checkReady = async () => {
      await page.waitForFunction(()=>document.querySelector('#offline-state')?.textContent==='Ready offline')
    }
    await checkReady()
    assert.equal(await page.evaluate(async ()=>(await navigator.serviceWorker.ready).scope),url)
    console.log(engine.name(), 'offline setup verified', await page.evaluate(async ()=> (await caches.keys()).length))
    await page.locator('.favorite').tap()
    await page.close()
    if (server.listening) { server.close(); server.closeAllConnections() }
    await context.setOffline(true)
    page=await context.newPage()
    watch(page)
    await page.goto(url)
    await checkReady()
    assert.equal(await page.locator('.favorite').getAttribute('aria-pressed'),'true')
    await page.locator('#play').tap()
    await page.waitForFunction(()=>window.played>=3)
    await page.locator('#play').tap()
    await page.locator('nav [data-nav="Beat library"]').tap()
    assert.equal(await page.locator('.choose').count(),40)
    await page.locator('nav [data-nav="BeatLab"]').tap()
    await page.locator('[data-row="2"][data-step="0"]').tap()
    await page.locator('#save-beat').tap()
    await page.goto(url+'index.html#beatlab')
    await checkReady()
    assert.equal(await page.locator('#my-beats .card').count(),1)
    console.log(engine.name(), 'cold offline launch, sounds, favorites, 40 lessons, BeatLab and offline reload passed')
  } finally {
    await browser.close()
    if (server.listening) server.close()
  }
}
