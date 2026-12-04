// Bounded TEST-only qualification with normal persistent HTTPS connections.
import https from 'node:https';
import dns from 'node:dns/promises';
import zlib from 'node:zlib';
import fs from 'node:fs';
import http2 from 'node:http2';
import { once } from 'node:events';
const registry=JSON.parse(fs.readFileSync('hackathon/compact/evidence/hosted-consultations.json'));
const test=registry.TEST, live=registry.LIVE;
if(test.conversation_id===live.conversation_id)throw Error('TEST/LIVE isolation failed');
const base=new URL(test.url).origin;
const address=await dns.lookup(new URL(base).hostname,{family:4});
const lookup=(_name,options,callback)=>options?.all ? callback(null,[address]) : callback(null,address.address,address.family);
const agent=new https.Agent({keepAlive:true,maxSockets:50,lookup});
const useHttp2=process.argv.includes('--http2');
const session=useHttp2?http2.connect(base,{lookup}):null;
if(session){await once(session,'connect');if(session.alpnProtocol!=='h2')throw Error('HTTP/2 was not negotiated');}
function request(method,path,data,token){
 if(session)return new Promise((resolve,reject)=>{
  const start=performance.now();const body=data===undefined?null:JSON.stringify(data);
  const headers={':method':method,':path':path,'content-type':'application/json','accept-encoding':'gzip'};
  if(token)headers.authorization='Bearer '+token;
  const stream=session.request(headers);let status;const chunks=[];
  stream.on('response',h=>{status=h[':status'];});stream.on('data',c=>chunks.push(c));stream.on('error',reject);
  stream.setTimeout(45000,()=>{reject(Error('HTTP/2 request timeout'));stream.close(http2.constants.NGHTTP2_CANCEL);});
  stream.on('end',()=>{if(status!==200)return reject(Error('HTTP '+status));
   try{let raw=Buffer.concat(chunks);if(raw[0]===31&&raw[1]===139)raw=zlib.gunzipSync(raw);
    resolve({data:JSON.parse(raw.toString()),latency:(performance.now()-start)/1000});
   }catch(error){reject(error);}});
  stream.end(body);
 });
 return new Promise((resolve,reject)=>{
  const start=performance.now();const body=data===undefined?null:JSON.stringify(data);
  const headers={'Content-Type':'application/json','Accept-Encoding':'gzip'};
  if(body)headers['Content-Length']=Buffer.byteLength(body);
  if(token)headers.Authorization='Bearer '+token;
  const req=https.request(new URL(path,base),{method,agent,headers},response=>{
   const chunks=[];response.on('data',chunk=>chunks.push(chunk));response.on('error',reject);
   response.on('end',()=>{
    if(response.statusCode!==200)return reject(Error('HTTP '+response.statusCode));
    try{let raw=Buffer.concat(chunks);if(raw[0]===31&&raw[1]===139)raw=zlib.gunzipSync(raw);
     resolve({data:JSON.parse(raw.toString()),latency:(performance.now()-start)/1000});
    }catch(error){reject(error);}
   });
  });
  req.setTimeout(45000,()=>req.destroy(Error('HTTPS request timeout')));
  req.on('error',reject);req.end(body);
 });
}
const tokensFile=useHttp2?'scratch/hosted/participants-http2.json':'scratch/hosted/participants-keepalive.json';
if(fs.existsSync(tokensFile))throw Error('Retain existing activity; do not repeat generation');
try{
 const conv=(await request('GET','/api/v3/conversations?conversation_id='+test.conversation_id)).data;
 if(!conv.topic.includes('SYNTHETIC ONLY'))throw Error('TEST label missing');
 const baseline=(await request('GET','/api/v3/math/pca2?conversation_id='+test.conversation_id)).data;
 const prior=(baseline['base-clusters']?.count||[]).reduce((a,b)=>a+b,0);
 const started=performance.now();const people=[],errors=[];
 await Promise.all(Array.from({length:50},(_,index)=>(async()=>{
  let token;const latencies=[];
  try{
   for(const [position,tid] of test.seed_tids.entries()){
    const vote=position===2?0:(index%3===position%3?-1:1);
    const result=await request('POST','/api/v3/votes',{conversation_id:test.conversation_id,tid,vote,lang:'en'},token);
    token=result.data.auth?.token||token;if(!token)throw Error('Native participant token missing');
    latencies.push(result.latency);
   }
   people.push({token,latencies});
  }catch(error){errors.push(error.message);}
 })()));
 const elapsed=(performance.now()-started)/1000;
 fs.writeFileSync(tokensFile,JSON.stringify(people),{mode:0o600,flag:'wx'});
 let math,count=0;const deadline=Date.now()+90000;
 do{
  math=(await request('GET','/api/v3/math/pca2?conversation_id='+test.conversation_id)).data;
  count=(math['base-clusters']?.count||[]).reduce((a,b)=>a+b,0);
  if(count>=prior+50)break;
  await new Promise(resolve=>setTimeout(resolve,3000));
 }while(Date.now()<deadline);
 const samples=people.flatMap(p=>p.latencies).sort((a,b)=>a-b);
 const round=n=>Math.round(n*1000)/1000;
 const result={status:people.length===50&&!errors.length&&count>=prior+50?'PASS':'FAIL',
  participants_completed:people.length,vote_requests_completed:samples.length,errors,
  elapsed_seconds:round(elapsed),latency_seconds:{p50:round(samples[Math.floor(samples.length*.5)]),p95:round(samples[Math.floor(samples.length*.95)]),max:round(Math.max(...samples))},
  math_participants_before:prior,math_participants:count,groups:math['group-clusters']?.length||0,
  transport:useHttp2?'50 logical clients multiplexed over one verified HTTP/2 TLS session':'HTTP/1.1 persistent HTTPS, up to 50 sockets',
  scope:'50 additional concurrent synthetic clients. Prior failed runs retained. No LIVE writes. HTTP/2 mode isolates application concurrency from TLS connection fanout; cold-connection fanout and sustained capacity are not proven by this run.'};
 fs.writeFileSync('hackathon/compact/evidence/hosted-load-'+(useHttp2?'http2':'keepalive')+'-results.json',JSON.stringify(result,null,2)+'\n');
 console.log(JSON.stringify(result,null,2));if(result.status!=='PASS')process.exitCode=1;
}finally{agent.destroy();session?.close();}
