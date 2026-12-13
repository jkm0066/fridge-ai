
const hits=new Map();
const key=()=>process.env.OPENROUTER_API_KEY?.trim().replace(/^["']|["']$/g,'');
export function gate(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST'){res.status(405).json({error:'Use POST.'});return false}
 if(!key()){res.status(503).json({error:'AI is not configured.'});return false}
 const origin=req.headers.origin;
 if(origin){try{if(new URL(origin).host!==req.headers.host){res.status(403).json({error:'Request not allowed.'});return false}}catch{res.status(403).json({error:'Request not allowed.'});return false}}
 const ip=String(req.headers['x-vercel-forwarded-for']||req.headers['x-forwarded-for']||'unknown').split(',')[0].trim(),now=Date.now();
 if(hits.size>1000)for(const [k,v] of hits){if(now-v.since>3600000)hits.delete(k)}
 let v=hits.get(ip);if(!v||now-v.since>3600000)v={since:now,n:0};
 if(v.n>=15){res.status(429).json({error:'AI request limit reached. Try again later.'});return false}
 v.n++;hits.set(ip,v);return true;
}
function jsonCandidates(message){
 const answer=(typeof message?.content==='string'?message.content:Array.isArray(message?.content)?message.content.map(p=>p.text||'').join(''):'').trim().replace(/<think>[\s\S]*?<\/think>/gi,'').trim();
 const result=[];
 function add(s){try{result.push(JSON.parse(s))}catch{}}
 add(answer);
 for(const m of answer.matchAll(/\x60\x60\x60(?:json)?\s*([\s\S]*?)\x60\x60\x60/gi))add(m[1]);
 // Parse complete balanced objects or arrays, never infer missing text.
 for(let i=0;i<answer.length;i++){
  if(answer[i]!=='{'&&answer[i]!=='[')continue;
  let depth=[],quoted=false,escaped=false;
  for(let j=i;j<answer.length;j++){
   const c=answer[j];
   if(quoted){if(escaped)escaped=false;else if(c==='\\')escaped=true;else if(c==='"')quoted=false;continue}
   if(c==='"'){quoted=true;continue}
   if(c==='{'||c==='[')depth.push(c);
   if(c==='}'||c===']'){if(depth.pop()!==(c==='}'?'{':'['))break;if(!depth.length){add(answer.slice(i,j+1));i=j;break}}
  }
 }
 return result;
}
export async function ai(content,validate,kind){
 const models=['nvidia/nemotron-3.5-super-vl:free','google/gemma-4-31b-it:free'];
 let last=Object.assign(Error('Invalid AI output'),{category:'OUTPUT'});
 const started=Date.now();
 for(let i=0;i<models.length;i++){
  const model=models[i],remaining=44000-(Date.now()-started);
  if(remaining<5000)break;
  try{
   const response=await fetch('https://openrouter.ai/api/v1/chat/completions',{
    method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+key(),'HTTP-Referer':'https://fridge-ai-murex.vercel.app','X-Title':'Fridge AI'},
    body:JSON.stringify({model,messages:[{role:'user',content}],response_format:{type:'json_object'},reasoning:{enabled:false},max_tokens:4096,stream:false}),signal:AbortSignal.timeout(Math.min(22000,remaining))});
   const data=await response.json().catch(()=>({}));
   if(!response.ok||data.error){
    const status=Number(data.error?.code)||response.status;
    let category='REQUEST';
    if(status===401||status===403)category='KEY';else if(status===402)category='CREDIT';else if(status===429)category='QUOTA';else if(status===404||status>=500)category='TEMPORARY';
    console.warn('AI upstream',kind,model,status,category);
    throw Object.assign(Error('AI unavailable'),{status,category});
   }
   const choice=data.choices?.[0];
   for(const candidate of jsonCandidates(choice?.message)){const value=validate(candidate);if(value!==null){console.info('AI parsed',kind,model);return value}}
   console.warn('AI output rejected',kind,model,'finish',choice?.finish_reason||'unknown','content length',typeof choice?.message?.content==='string'?choice.message.content.length:0);
   throw Object.assign(Error('Invalid AI output'),{category:'OUTPUT'});
  }catch(e){last=e;if(['KEY','CREDIT','QUOTA'].includes(e.category))throw e}
 }
 throw last;
}
export function fail(res,e){
 const messages={KEY:'AI service key is invalid or restricted.',CREDIT:'AI free service access is unavailable.',QUOTA:'Free AI request limit reached. Try again later.',TEMPORARY:'Free AI model is temporarily unavailable. Try again.',OUTPUT:'AI could not reliably read this image. Try a clearer photo or add ingredients manually.',REQUEST:'AI rejected the request. Try a different photo.'};
 return res.status(e.status===429?429:502).json({error:messages[e.category]||'AI is temporarily unavailable. Try again or add ingredients manually.',code:e.category||'UNAVAILABLE'})
}
