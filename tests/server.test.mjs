import test from 'node:test'
import assert from 'node:assert/strict'
import {homeAddress, appServer} from '../server.mjs'
import {readFile} from 'node:fs/promises'
import {once} from 'node:events'

test('phone preview selects a private address on a physical interface', () => {
  const addr = address => [{family:'IPv4', address}]
  const cases = {lo0:addr('127.0.0.1'),en2:addr('198.51.100.1'),utun1:addr('10.0.0.23')}
  assert.equal(homeAddress(cases),undefined)
  assert.equal(homeAddress({...cases,en0:addr('192.168.1.7')}),'192.168.1.7')
})
test('the preview serves only the standalone app', async () => {
  const html = await readFile(new URL('../index.html',import.meta.url),'utf8')
  const server = appServer(html)
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  try {
    const url = 'http://127.0.0.1:'+server.address().port
    assert.equal(await (await fetch(url)).text(),html)
    assert.equal((await fetch(url+'/src/app.js')).status,404)
    assert.equal((await fetch(url+'/.sources/')).status,404)
    assert.equal((await fetch(url+'/',{method:'POST'})).status,405)
  } finally { server.close() }
})
