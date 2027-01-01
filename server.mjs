import http from 'node:http'
import {readFile} from 'node:fs/promises'
import {networkInterfaces} from 'node:os'
import {pathToFileURL} from 'node:url'
import qr from 'qrcode-terminal'

export function homeAddress(interfaces) {
  const physical = Object.keys(interfaces).filter(name => /^en\d+$/.test(name)).sort()
  for (const name of physical) {
    const ipv4 = interfaces[name].find(entry => !entry.internal && entry.family === 'IPv4' &&
      /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(entry.address))
    if (ipv4) return ipv4.address
  }
}

export function showCode(url) {
  qr.generate(url,{small:true},code => {
    // Use explicit colors so both light and dark terminal themes work.
    const rows = code.trimEnd().split('\n')
    const rim = '█'.repeat(rows[0].length)
    const art = [rim,rim,...rows,rim,rim].map(line => '  \x1b[97;40m███' + line + '███\x1b[0m')
    console.log(art.join('\n'))
  })
}

const publicFiles = new Map([
  ['/sw.js','text/javascript'],
  ['/manifest.webmanifest','application/manifest+json'],
  ...[167,180,192,512].map(n=>['/icons/drum-'+n+'.png','image/png'])
])
export function appServer(html) {
  // No directory serving, user data endpoints or requests to other services.
  return http.createServer(async (req,res) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return res.writeHead(405).end()
    const path = req.url.split('?')[0]
    const page = ['/','/index.html'].includes(path)
    if (!page && !publicFiles.has(path)) return res.writeHead(404).end()
    let body = html
    if (!page) {
      try { body = await readFile(new URL('.'+path,import.meta.url)) }
      catch { return res.writeHead(404).end() }
    }
    res.writeHead(200,{'Content-Type':page ? 'text/html; charset=utf-8' : publicFiles.get(path),'Cache-Control':'no-cache',
      'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer',
      'Permissions-Policy':'microphone=(), camera=(), geolocation=()'})
    res.end(body)
  })
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const phone = process.argv.includes('--phone')
  const port = Number(process.env.PORT || 4180)
  const host = phone ? homeAddress(networkInterfaces()) : '127.0.0.1'
  if (!host) {
    console.error('Connect this Mac to your home network, then open the shortcut again.')
    process.exit(1)
  }
  const html = await readFile(new URL('index.html',import.meta.url))
  const server = appServer(html)
  server.on('error', err => {
    console.error(err.code === 'EADDRINUSE' ?
      'This address is already in use. Close the other preview window and try again.' : err.message)
    process.exitCode = 1
  })
  server.listen(port,host,() => {
    const url = 'http://' + host + ':' + server.address().port + '/'
    if (phone) {
      console.log('\n  BEATBOOK    •    Phone preview')
      console.log('  Connect your phone to the same home Wi-Fi and scan this code.\n')
      showCode(url)
      console.log('\n  Or open ' + url + ' on your phone.')
      console.log('  Other people on this network can open the app while this runs.')
      console.log('  Keep this window open. Press Control-C to stop sharing.\n')
    } else console.log('Open Beatbook at ' + url + '  ·  Control-C to stop')
  })
}
