export function normalizeCandidates(batches) {
  const seen = new Set(), candidates = [];
  for (const [fallbackSource, batch] of batches) {
    for (const item of batch.slice(0, 10)) {
      if (typeof item?.text !== 'string' || !item.text.trim() || typeof item.url !== 'string') continue;
      try {
        const url = new URL(item.url);
        if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) continue;
        const host = url.hostname.toLowerCase().replace(/^(www|old|new|m)\./, '');
        if (!host.includes('.') || /^(localhost|127\.|0\.|10\.|192\.168\.|169\.254\.)/.test(host)) continue;
        const source = ['reddit.com', 'redd.it'].includes(host) ? 'reddit' : ['x.com', 'twitter.com'].includes(host) ? 'twitter' : fallbackSource;
        // Search-engine articles are not customer conversations, even if topically relevant.
        if (source === 'google' && /\/(blog|blogs|news|guides?|councils|articles?)\//i.test(url.pathname)) continue;
        if (source === 'reddit' && !(host === 'redd.it' || (host === 'reddit.com' && /\/comments\//.test(url.pathname)))) continue;
        if (source === 'twitter' && !(['x.com', 'twitter.com'].includes(host) && /\/status\/\d+/.test(url.pathname))) continue;
        const redditId = source === 'reddit' && url.pathname.match(/\/comments\/([a-z0-9]+)/i)?.[1];
        const tweetId = source === 'twitter' && url.pathname.match(/\/status\/(\d+)/)?.[1];
        const keyUrl = new URL(url); keyUrl.hash = '';
        for (const key of [...keyUrl.searchParams.keys()]) if (/^(utm_|ref$|fbclid$|gclid$)/i.test(key)) keyUrl.searchParams.delete(key);
        const key = tweetId ? `twitter:${tweetId}` : redditId ? `reddit:${redditId}` : host + keyUrl.pathname.replace(/\/$/, '') + keyUrl.search;
        if (seen.has(key)) continue;
        seen.add(key); candidates.push({ source, url: item.url, text: item.text.trim().slice(0, 2400) });
      } catch { /* Invalid source URL. */ }
    }
  }
  return candidates.slice(0, 30);
}
