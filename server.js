import express from 'express';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { search as reddit } from './collectors/reddit.js';
import { search as twitter } from './collectors/twitter.js';
import { search as google } from './collectors/google.js';
import { generateQueries, qualify } from './qualify.js';
import { normalizeCandidates } from './lib/candidates.js';
import { PublicError } from './lib/http.js';
export function configuration() {
  return { ai: Boolean(process.env.OPENAI_API_KEY), paidEnabled: process.env.ALLOW_PAID_API === 'true', sources: {
    reddit: process.env.APIFY_TOKEN ? 'Apify' : process.env.SERPER_API_KEY ? 'Google index' : null,
    twitter: process.env.X_BEARER_TOKEN ? 'X API' : process.env.SERPER_API_KEY ? 'Google index' : null,
    google: process.env.SERPER_API_KEY ? 'Serper' : null } };
}
export function createApp(dependencies = {}) {
  const app = express();
  const collectors = dependencies.collectors || { reddit, twitter, google };
  const queryGenerator = dependencies.generateQueries || generateQueries;
  const qualifier = dependencies.qualify || qualify;
  const getConfiguration = dependencies.configuration || configuration;
  let busy = false, searches = 0;
  const maxSearches = Math.min(20, Math.max(1, Number(process.env.MAX_SESSION_SEARCHES) || 5));
  app.disable('x-powered-by');
  app.use((req, res, next) => {
    const port = req.socket.localPort;
    const localHosts = [`localhost:${port}`, `127.0.0.1:${port}`];
    if (port === 80) localHosts.push('localhost', '127.0.0.1');
    if (!localHosts.includes(req.headers.host)) return res.status(403).json({ error: 'Use the local app address.' });
    res.set({ 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer',
      'Content-Security-Policy': "default-src 'self'; style-src 'self'; script-src 'self'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'" });
    next();
  });
  app.use(express.json({ limit: '16kb' }));
  app.get('/api/health', (req, res) => res.json({ ok: true, ...getConfiguration(), searchesRemaining: Math.max(0, maxSearches - searches) }));
  app.use(express.static(fileURLToPath(new URL('./public', import.meta.url))));
  app.post('/api/search', async (req, res) => {
    if (req.headers.origin && req.headers.origin !== `http://${req.headers.host}`) return res.status(403).json({ error: 'Search must be submitted from this local app.' });
    const profile = Object.fromEntries(['product', 'targetCustomer', 'problem'].map(key => [key, typeof req.body?.[key] === 'string' ? req.body[key].trim() : '']));
    if (!Object.values(profile).every(value => value && value.length <= 1000)) return res.status(400).json({ error: 'Fill all three fields (max 1000 characters each).' });
    const config = getConfiguration();
    if (!config.ai || !config.paidEnabled || !Object.values(config.sources).some(Boolean)) return res.status(503).json({ error: 'Setup needed: add OPENAI_API_KEY and at least one search provider to .env, set ALLOW_PAID_API=true, then restart npm start.' });
    if (busy) return res.status(429).json({ error: 'A search is already running. Please wait for it to finish.' });
    if (searches >= maxSearches) return res.status(429).json({ error: 'Session search limit reached. Restart the server to approve another session.' });
    busy = true; searches += 1;
    const errors = [];
    try {
      const queries = await queryGenerator(profile);
      const names = Object.keys(collectors);
      const results = await Promise.allSettled(names.map(name => collectors[name](queries[name])));
      const batches = [];
      results.forEach((result, index) => {
        if (result.status === 'rejected') errors.push({ source: names[index], message: result.reason instanceof PublicError ? result.reason.message : 'Search failed. Please retry or check provider configuration.' });
        else if (!Array.isArray(result.value)) errors.push({ source: names[index], message: 'Provider returned an invalid result list.' });
        else batches.push([names[index], result.value]);
      });
      const candidates = normalizeCandidates(batches);
      const opportunities = candidates.length ? await qualifier(profile, candidates) : [];
      res.json({ opportunities, errors });
    } catch (error) {
      res.status(502).json({ error: error instanceof PublicError ? error.message : 'AI processing failed. Please retry.', errors });
    } finally { busy = false; }
  });
  app.use((error, req, res, next) => res.status(error.type === 'entity.too.large' ? 413 : 400).json({ error: 'Invalid request. Send JSON with three text fields, up to 1000 characters each.' }));
  return app;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  createApp().listen(Number(process.env.PORT || 3000), '127.0.0.1', () => console.log(`Leadameleon ready at http://localhost:${process.env.PORT || 3000}`));
}
