import {build} from 'esbuild'
import {readFile,writeFile} from 'node:fs/promises'

const {outputFiles} = await build({
  entryPoints:['src/app.js','src/theme.css'],
  outdir:'bundle',
  bundle:true,
  write:false,
  platform:'browser',
  target:['safari15','chrome100'],
  loader:{'.svg':'base64','.webp':'dataurl','.wav':'dataurl','.woff2':'dataurl'},
  minify:true
})
const get = suffix => outputFiles.find(f => f.path.endsWith(suffix)).text
const license = await Promise.all(['@fontsource-variable/bricolage-grotesque','@fontsource-variable/dm-sans','lucide'].map(name => readFile('node_modules/'+name+'/LICENSE','utf8')))
const logo = await readFile('assets/mark.svg','base64')
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#f8f7f0">
<meta name="apple-mobile-web-app-capable" content="yes">
<title>Beatbook · Drum practice</title>
<link rel="icon" href="data:image/svg+xml;base64,${logo}">
<style>${get('.css')}</style>
</head>
<body>
<div id="root"></div>
<noscript>Turn on JavaScript to play the drum patterns.</noscript>
<script>${get('.js')}</script>
<!-- Bundled font and icon licenses
${license.join('\n').replace(/[ \t]+$/gm, '').replaceAll('--','- -')}
-->
</body></html>`
await writeFile('index.html',html)
console.log('Wrote self-contained index.html ('+Math.round(html.length/1024)+' KiB)')
