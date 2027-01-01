import {chromium} from 'playwright'
import {readFile,mkdir} from 'node:fs/promises'
const svg = await readFile('assets/mark.svg','base64')
await mkdir('icons',{recursive:true})
const browser=await chromium.launch({channel:'chrome'})
try {
  const page=await browser.newPage()
  await page.setContent(`<style>body{height:100vh;background:#ffda59;margin:0;display:grid;place-items:center}img{width:78%}</style><img src="data:image/svg+xml;base64,${svg}">`)
  for(const size of [167,180,192,512]) {
    await page.setViewportSize({width:size,height:size})
    await page.waitForTimeout(250)
    await page.screenshot({path:'icons/drum-'+size+'.png'})
  }
} finally {await browser.close()}
