import { searchIndexed } from './google.js';
import { fetchJson, PublicError, requirePaidAccess } from '../lib/http.js';
export async function search(query) {
  if (!process.env.APIFY_TOKEN) return searchIndexed(query, 'reddit');
  requirePaidAccess();
  const actor = (process.env.APIFY_REDDIT_ACTOR || 'apify/reddit-scraper').replace('/', '~');
  if (!['apify~reddit-scraper', 'harshmaur~reddit-scraper'].includes(actor)) throw new PublicError('Supported Reddit actors: apify/reddit-scraper or harshmaur/reddit-scraper.');
  const input = actor.startsWith('harshmaur')
    ? { searchTerms: [query.slice(0, 200)], searchPosts: true, searchComments: false, searchCommunities: false, searchSort: 'relevance', maxPostsCount: 10, maxCommentsCount: 0, crawlCommentsPerPost: false, includeNSFW: false }
    : { scrapeMode: 'posts', searchQueries: [query.slice(0, 200)], maxSearchResultsPerQuery: 10, maxPostsPerCommunity: 10, includeNsfw: false };
  const data = await fetchJson(`https://api.apify.com/v2/acts/${actor}/run-sync-get-dataset-items?timeout=35&maxTotalChargeUsd=0.10&maxItems=10&limit=10&clean=true`, {
    method: 'POST', headers: { Authorization: `Bearer ${process.env.APIFY_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  }, 'Reddit / Apify', 40000);
  if (!Array.isArray(data)) throw new PublicError('Reddit returned an invalid result list.');
  return data.slice(0, 10).map(item => ({ source: 'reddit',
    url: item.url || item.postUrl || (item.permalink?.startsWith('/') ? `https://www.reddit.com${item.permalink}` : item.permalink),
    text: [item.title, item.body || item.selftext || item.text].filter(x => typeof x === 'string').join('\n') }));
}
