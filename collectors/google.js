import { fetchJson, PublicError, requirePaidAccess } from '../lib/http.js';
export async function searchIndexed(query, source = 'google') {
  if (!process.env.SERPER_API_KEY) throw new PublicError('Add SERPER_API_KEY to enable Google and indexed social search.');
  requirePaidAccess();
  const scope = source === 'reddit' ? ' site:reddit.com inurl:comments' : source === 'twitter' ? ' (site:x.com OR site:twitter.com) inurl:status' : ' discussion';
  const data = await fetchJson('https://google.serper.dev/search', {
    method: 'POST', headers: { 'X-API-KEY': process.env.SERPER_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ q: query.slice(0, 200) + scope, num: 10 }),
  }, 'Google / Serper');
  if (!Array.isArray(data.organic)) {
    if (data.organic === undefined && data.searchParameters) return [];
    throw new PublicError('Google returned an invalid result list.');
  }
  return data.organic.slice(0, 10).map(item => ({ source, url: item.link, title: item.title,
    text: [item.title, item.snippet].filter(x => typeof x === 'string').join('\n') }));
}
export async function search(query) { return searchIndexed(query); }
