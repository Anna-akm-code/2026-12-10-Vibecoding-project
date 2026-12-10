import { searchIndexed } from './google.js';
import { fetchJson, PublicError, requirePaidAccess } from '../lib/http.js';
export async function search(query) {
  if (!process.env.X_BEARER_TOKEN) return searchIndexed(query, 'twitter');
  requirePaidAccess();
  const params = new URLSearchParams({ query: query.slice(0, 200) + ' -is:retweet', max_results: '10' });
  const data = await fetchJson('https://api.x.com/2/tweets/search/recent?' + params, {
    headers: { Authorization: `Bearer ${process.env.X_BEARER_TOKEN}` },
  }, 'X');
  if (data.errors?.length) throw new PublicError('X could not complete the search. Check account access and query.');
  if (!data.data && data.meta?.result_count === 0) return [];
  if (!Array.isArray(data.data)) throw new PublicError('X returned an invalid result list.');
  return data.data.slice(0, 10).filter(item => /^\d+$/.test(item.id)).map(item => ({ source: 'twitter', url: `https://x.com/i/web/status/${item.id}`, text: item.text }));
}
