import express from 'express';
import {search as reddit} from './collectors/reddit.js';
import {search as twitter} from './collectors/twitter.js';
import {search as google} from './collectors/google.js';
import {qualify} from './qualify.js';
const app=express(); app.use(express.json({limit:'16kb'})); app.use(express.static('public'));
app.post('/api/search',async(req,res)=>{
const profile=req.body??{};
if(!['product','targetCustomer','problem'].every(k=>typeof profile[k]==='string'&&profile[k].trim()&&profile[k].length<=1000))return res.status(400).json({error:'Fill all three fields (max 1000 characters each).'});
const query=profile.problem.trim().slice(0,200);
const sources={reddit,twitter,google};
const names=Object.keys(sources);
const settled=await Promise.allSettled(names.map(async n=>await sources[n](query)));
const errors=[], candidates=[], seen=new Set();
settled.forEach((r,i)=>{
if(r.status==='rejected'){errors.push({source:names[i],message:'Search failed or provider not configured'});return;}
if(!Array.isArray(r.value)){errors.push({source:names[i],message:'Invalid collector response'});return;}
for(const c of r.value.slice(0,15)){if(typeof c?.text!=='string'||typeof c?.url!=='string')continue;
try{const u=new URL(c.url);if(!['https:','http:'].includes(u.protocol)||seen.has(u.href))continue;seen.add(u.href);candidates.push({source:names[i],url:u.href,text:c.text.slice(0,3000)});}catch{}}
});
if(!candidates.length)return res.json({opportunities:[],errors});
try{res.json({opportunities:await qualify(profile,candidates),errors});}catch{res.status(502).json({error:'AI qualification failed. Check server configuration.',errors});}
});
app.listen(Number(process.env.PORT||3000),'127.0.0.1',()=>console.log('Leadameleon ready on localhost'));
