export async function search(query){
if(!process.env.X_BEARER_TOKEN)throw Error('Missing X_BEARER_TOKEN');
const q=new URLSearchParams({query:query.slice(0,200),max_results:'10'});
const r=await fetch('https://api.x.com/2/tweets/search/recent?'+q,{headers:{Authorization:'Bearer '+process.env.X_BEARER_TOKEN},signal:AbortSignal.timeout(20000)});
if(!r.ok)throw Error('X search failed');
const d=await r.json();return (d.data||[]).map(x=>({source:'twitter',url:'https://x.com/i/web/status/'+x.id,text:x.text}));
}
