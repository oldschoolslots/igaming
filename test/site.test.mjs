import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { createServer } from 'node:net';
import { once } from 'node:events';

let child, origin, folder, authorization, port;
const game = '/ru/game-hub';
const casino = '/ru/casino-intelligence';

before(async () => {
  const reservation = createServer().listen(0, '127.0.0.1');
  await once(reservation, 'listening');
  port = reservation.address().port;
  await new Promise(resolve => reservation.close(resolve));
  origin = 'http://localhost:' + port;
  folder = await mkdtemp(join(tmpdir(), 'igamingbuild-'));
  const password = 'test-fixture-credential';
  authorization = 'Basic ' + Buffer.from('editor:' + password).toString('base64');
  child = spawn(process.execPath, ['server.mjs'], {
    env: { ...process.env, PORT: String(port), PREVIEW_ORIGIN: '', GAME_ORIGIN: 'https://game.example',
      CASINO_ORIGIN: 'https://casino.example', ADMIN_USER: 'editor', ADMIN_PASSWORD: password,
      DB_FILE: join(folder, 'drafts.sqlite') },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  assert.match(String((await once(child.stdout, 'data'))[0]), /listening/);
});

after(async () => {
  if (child) {
    const exited = once(child, 'exit');
    child.kill();
    await exited;
  }
  if (folder) await rm(folder, { recursive: true, force: true });
});

test('server HTML exposes sourced facts, unique headings and canonical metadata', async () => {
  const res = await fetch(origin + game + '/games/gates-of-olympus');
  assert.equal(res.status, 200);
  assert.match(res.headers.get('x-robots-tag'), /noindex/);
  const html = await res.text();
  assert.equal((html.match(/<h1>/g) || []).length, 1);
  assert.match(html, /96,50%/);
  assert.match(html, /pragmaticplay\.com\/en\/games\/gates-of-olympus/);
  assert.ok(html.includes('rel="canonical" href="' + origin + game + '/games/gates-of-olympus"'));
  const schema = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
  assert.ok(schema['@graph'].some(item => item['@type'] === 'VideoGame'));
});

test('public navigation serves each internal HTML target with distinct metadata', async () => {
  const seen = new Set();
  const titles = new Set();
  const queue = [game + '/', casino + '/', game + '/families/olympus', casino + '/reviews', casino + '/complaints/new'];
  while (queue.length) {
    const path = queue.shift();
    if (seen.has(path)) continue;
    seen.add(path);
    const res = await fetch(origin + path);
    assert.equal(res.status, 200, path);
    const html = await res.text();
    const title = html.match(/<title>(.*?)<\/title>/)[1];
    assert.ok(!titles.has(title), path + ' duplicate title: ' + title);
    titles.add(title);
    for (const [, href] of html.matchAll(/<a [^>]*href="(\/ru\/[^"]*)"/g)) queue.push(href);
  }
  assert.ok(seen.size > 30);
});

test('query canonicals omit filters and text is escaped', async () => {
  const res = await fetch(origin + casino + '/casinos?q=%3Cimg%3E&territory=co');
  const html = await res.text();
  assert.ok(html.includes('value="&lt;img&gt;"'));
  assert.ok(html.includes('value="co" selected'));
  assert.ok(html.includes('rel="canonical" href="' + origin + casino + '/casinos"'));
  assert.match(html, /По выбранным условиям записей нет/);
  assert.equal((await fetch(origin + '/sitemap.xml')).headers.get('content-type'), 'application/xml; charset=utf-8');
});

test('known domains are scoped, unsupported locales and unknown hosts return 404', async () => {
  async function req(path, host) {
    const { request } = await import('node:http');
    return await new Promise(resolve => {
      request({ hostname: '127.0.0.1', port, path, headers: { Host: host } }, res => { res.resume(); resolve(res.statusCode); }).end();
    });
  }
  assert.equal(await req('/ru/', 'unexpected.example'), 404);
  assert.equal(await req('/ru/', 'game.example'), 200);
  assert.equal(await req('/ru/', 'casino.example'), 200);
  assert.equal(await req('/ru/casinos', 'game.example'), 404);
  assert.equal(await req('/ru/casinos', 'casino.example'), 200);
  assert.equal(await req('/en-gb/', 'casino.example'), 404);
});

test('admin rejects unauthorized/foreign origin writes and isolates stored drafts', async () => {
  const path = origin + '/admin?site=game';
  assert.equal((await fetch(path)).status, 401);
  const body = new URLSearchParams({ title: '<script>Draft</script>', body: 'Editorial note' });
  assert.equal((await fetch(path, { method: 'POST', headers: { authorization, origin: 'https://unexpected.example' }, body })).status, 403);
  const result = await fetch(path, { method: 'POST', headers: { authorization, origin }, body, redirect: 'manual' });
  assert.equal(result.status, 303);
  const req = url => fetch(url, { headers: { authorization } });
  assert.match(await (await req(path)).text(), /&lt;script&gt;Draft&lt;\/script&gt;/);
  assert.doesNotMatch(await (await req(origin + '/admin?site=casino')).text(), /Editorial note/);
  assert.doesNotMatch(await (await fetch(origin + game + '/')).text(), /Editorial note/);
});

test('catalogues publish sourced records and scope filtered results', async () => {
  const games = await (await fetch(origin + game + '/games?q=Sweet')).text();
  assert.match(games, /Sweet Bonanza/);
  assert.doesNotMatch(games, /Sugar Rush/);
  const comparison = await (await fetch(origin + casino + '/compare')).text();
  assert.match(comparison, /039028-R-319297-014/);
  assert.match(comparison, /039435-R-319329-009/);

  const operators = await (await fetch(origin + casino + '/casinos?q=319297&territory=gb')).text();
  assert.match(operators, /888 UK Limited/);
  assert.doesNotMatch(operators, /Betfair Casino Limited/);
  const profile = await (await fetch(origin + casino + '/casinos/888')).text();
  assert.match(profile, /public-register\/business\/detail\/39028/);
});
