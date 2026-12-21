const { test } = require('node:test');
const assert = require('node:assert/strict');
const {createServer} = require('../app');
const {openDb} = require('../src/db');
const server = createServer(openDb(':memory:'));
test('servidor responde Olá, Mundo! com HTTP 200', async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  try {
    const resp = await fetch('http://127.0.0.1:' + server.address().port + '/');
    assert.equal(resp.status, 200);
    assert.match(resp.headers.get('content-type'), /text\/plain/);
    assert.equal(await resp.text(), 'Olá, Mundo!');
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
});
