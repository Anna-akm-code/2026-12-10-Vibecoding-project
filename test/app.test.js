import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../server.js';
import { normalizeCandidates } from '../lib/candidates.js';
import { PublicError } from '../lib/http.js';
import { qualify, generateQueries } from '../qualify.js';
import { search as google } from '../collectors/google.js';
import { search as reddit } from '../collectors/reddit.js';
import { search as twitter } from '../collectors/twitter.js';
const profile = { product: 'Invoice reminders', targetCustomer: 'Freelancers', problem: 'Late payments' };
const config = () => ({ ai: true, paidEnabled: true, sources: { reddit: 'test', twitter: 'test', google: 'test' } });
const candidate = { source: 'reddit', url: 'https://www.reddit.com/r/freelance/comments/abc123/help/', text: 'I need automatic invoice reminders.' };
async function withServer(deps, fn) {
  const server = createApp(deps).listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  try { await fn(`http://127.0.0.1:${server.address().port}`); }
  finally { await new Promise(resolve => server.close(resolve)); }
}
const post = (base, body = profile) => fetch(base + '/api/search', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
test('normalization deduplicates social aliases, keeps original URL, rejects unsafe links and non-posts', () => {
  const input = [candidate, { ...candidate, url: 'https://old.reddit.com/r/freelance/comments/abc123/other/?utm_source=test' },
    { ...candidate, url: 'javascript:alert(1)' }, { ...candidate, url: 'https://reddit.com/r/freelance' },
    { source: 'google', url: 'https://x.com/person/status/123?s=20', text: 'Hello' },
    { source: 'google', url: 'https://twitter.com/i/web/status/123', text: 'Hello' }];
  const out = normalizeCandidates([['google', input]]);
  assert.equal(out.length, 2); assert.equal(out[0].url, candidate.url); assert.equal(out[1].source, 'twitter');
});
test('HTTP workflow runs all sources concurrently, tolerates failure and deduplicates', async () => {
  let started = 0;
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  const collector = async () => { started++; if (started === 3) release(); await gate; return [candidate]; };
  await withServer({ configuration: config, generateQueries: async () => ({ reddit: 'a', twitter: 'b', google: 'c' }),
    collectors: { reddit: collector, google: collector, twitter: async () => { await collector(); throw new PublicError('X timed out.'); } },
    qualify: async (_, candidates) => { assert.equal(candidates.length, 1); return [{ ...candidate, summary: 'Needs reminders', relevanceReason: 'Fits invoicing', relevanceScore: 90 }]; },
  }, async base => { const response = await post(base); assert.equal(response.status, 200); const data = await response.json(); assert.equal(data.opportunities.length, 1); assert.equal(data.errors[0].source, 'twitter'); });
});
test('empty results skip AI qualification', async () => {
  await withServer({ configuration: config, generateQueries: async () => ({ google: 'test' }), collectors: { google: async () => [] }, qualify: () => { throw Error('Must not run'); } },
    async base => { assert.deepEqual(await (await post(base)).json(), { opportunities: [], errors: [] }); });
});
test('missing config and invalid input spend no API calls; malformed JSON gets JSON error', async () => {
  await withServer({ configuration: () => ({ ai: false, paidEnabled: false, sources: {} }), generateQueries: () => { throw Error('Must not run'); } }, async base => {
    assert.equal((await post(base, { ...profile, product: ' ' })).status, 400);
    assert.equal((await post(base)).status, 503);
    const response = await fetch(base + '/api/search', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{' });
    assert.equal(response.status, 400); assert.ok((await response.json()).error);
    assert.equal((await fetch(base + '/')).status, 200);
  });
});
test('all provider failures produce actionable errors without leaking raw exceptions', async () => {
  await withServer({ configuration: config, generateQueries: async () => ({ google: 'test' }), collectors: { google: async () => { throw Error('SECRET'); } } }, async base => {
    const data = await (await post(base)).json(); assert.equal(data.errors.length, 1); assert.equal(data.opportunities.length, 0); assert.ok(!JSON.stringify(data).includes('SECRET'));
  });
});
test('AI failure recovers busy lock and preserves provider errors', async () => {
  await withServer({ configuration: config, generateQueries: async () => ({ reddit: 'test', twitter: 'test' }), collectors: { reddit: async () => [candidate], twitter: async () => { throw new PublicError('Unavailable'); } }, qualify: async () => { throw new PublicError('AI timeout'); } }, async base => {
    for (let i = 0; i < 2; i++) { const response = await post(base); assert.equal(response.status, 502); assert.equal((await response.json()).errors.length, 1); }
  });
});
test('AI and provider adapters use bounded requests and validate results (mocked network)', async t => {
  const saved = Object.fromEntries(['OPENAI_API_KEY', 'SERPER_API_KEY', 'APIFY_TOKEN', 'APIFY_REDDIT_ACTOR', 'X_BEARER_TOKEN', 'ALLOW_PAID_API'].map(key => [key, process.env[key]]));
  t.after(() => { for (const [key, value] of Object.entries(saved)) { if (value === undefined) delete process.env[key]; else process.env[key] = value; } });
  Object.assign(process.env, { OPENAI_API_KEY: 'test', SERPER_API_KEY: 'test', ALLOW_PAID_API: 'true' });
  delete process.env.APIFY_TOKEN; delete process.env.X_BEARER_TOKEN;
  delete process.env.APIFY_REDDIT_ACTOR;
  const reply = data => new Response(JSON.stringify(data), { status: 200 });
  let aiOutput = { reddit: 'invoice reminders', twitter: 'invoice reminders', google: 'invoice reminders' };
  const mockedFetch = t.mock.method(globalThis, 'fetch', async (url, options) => {
    if (url.includes('openai.com')) { const body = JSON.parse(options.body); assert.equal(body.response_format.json_schema.strict, true); assert.ok(body.max_completion_tokens <= 3200); return reply({ choices: [{ finish_reason: 'stop', message: { content: JSON.stringify(aiOutput) } }] }); }
    if (url.includes('serper.dev')) return reply({ organic: [{ title: 'Help', snippet: 'Need reminders', link: candidate.url }] });
    if (url.includes('api.x.com')) return reply({ data: [{ id: '123', text: 'Need reminders' }] });
    if (url.includes('api.apify.com')) { assert.ok(url.includes('maxTotalChargeUsd=0.10')); return reply([{ url: candidate.url, title: 'Help', body: 'Need reminders' }]); }
    throw Error('Unexpected request');
  });
  assert.equal((await generateQueries(profile)).reddit, 'invoice reminders');
  const valid = { index: 0, summary: 'Needs reminders', relevanceReason: 'Fits the product', relevanceScore: 90, intent: 'recommendation_request', evidence: 'automatic invoice reminders' };
  aiOutput = { opportunities: [valid, valid, { ...valid, index: 99 }, { ...valid, relevanceScore: 10 }, { ...valid, evidence: 'invented text' }] };
  assert.equal((await qualify(profile, [candidate])).length, 1);
  aiOutput = { opportunities: [{ ...valid, evidence: 'invented text' }] }; assert.deepEqual(await qualify(profile, [candidate]), []);
  aiOutput = { reddit: '', google: 'ok', twitter: 'ok' }; await assert.rejects(() => generateQueries(profile));
  assert.equal((await google('test')).length, 1); assert.equal((await reddit('test'))[0].source, 'reddit'); assert.equal((await twitter('test'))[0].source, 'twitter');
  process.env.APIFY_TOKEN = 'test'; process.env.X_BEARER_TOKEN = 'test';
  assert.equal((await reddit('test'))[0].url, candidate.url); assert.equal((await twitter('test'))[0].url, 'https://x.com/i/web/status/123');
  process.env.APIFY_REDDIT_ACTOR = 'harshmaur~reddit-scraper';
  assert.equal((await reddit('test'))[0].url, candidate.url);
  const actorCall = mockedFetch.mock.calls.at(-1);
  assert.equal(JSON.parse(actorCall.arguments[1].body).crawlCommentsPerPost, false);
  assert.deepEqual(JSON.parse(actorCall.arguments[1].body).searchTerms, ['test']);
  mockedFetch.mock.mockImplementation(async () => new Response('secret provider response', { status: 401 }));
  await assert.rejects(() => google('test'), /HTTP 401/);
  mockedFetch.mock.mockImplementation(async () => { throw new DOMException('timeout', 'TimeoutError'); });
  await assert.rejects(() => google('test'), /timed out/);
  delete process.env.SERPER_API_KEY; await assert.rejects(() => google('test'), /SERPER_API_KEY/);
});

test('rejects hostile Host/Origin before any paid requests', async () => {
  const { request } = await import('node:http');
  await withServer({ configuration: config, generateQueries: () => { throw Error('Must not run'); } }, async base => {
    const response = await new Promise((resolve, reject) => {
      const req = request(base + '/api/search', { method: 'POST', headers: { Host: 'attacker.example', Origin: 'http://attacker.example', 'Content-Type': 'application/json' } }, res => { res.resume(); resolve(res); });
      req.on('error', reject); req.end(JSON.stringify(profile));
    });
    assert.equal(response.statusCode, 403);
  });
});

