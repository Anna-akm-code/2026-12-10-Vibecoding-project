export async function search(query){
if(!process.env.SERPER_API_KEY)throw Error('Missing SERPER_API_KEY');
const r=await fetch('https://google.serper.dev/search',{method:'POST',headers:{'X-API-KEY':process.env.SERPER_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({q:query+' discussion recommendations',num:10}),signal:AbortSignal.timeout(20000)});
if(!r.ok)throw Error('Google provider failed');
const d=await r.json();return (d.organic||[]).map(x=>({source:'google',url:x.link,text:[x.title,x.snippet].filter(Boolean).join('\n')}));
}
