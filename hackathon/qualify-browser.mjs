import {chromium} from 'playwright-core';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const state=JSON.parse(await fs.readFile(path.join(root,'scratch/hackathon/prd01-consultations.json'),'utf8'));
const spec=JSON.parse(await fs.readFile(path.join(root,'hackathon/prd01.json'),'utf8'));
const out=path.join(root,'hackathon/evidence');await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
const results=[];
const external=new Set();
const errors=[];
function assert(value,message){if(!value)throw new Error(message);}
async function until(fn,timeout=25000){const start=Date.now();while(Date.now()-start<timeout){const value=await fn();if(value)return value;await new Promise(r=>setTimeout(r,250));}throw new Error('Condition did not become true within '+timeout+'ms');}
async function context(options={}){const c=await browser.newContext({ignoreHTTPSErrors:true,...options});await c.route('**/*',route=>{const url=new URL(route.request().url());if(url.hostname==='localhost'||url.protocol==='data:'||url.protocol==='blob:')return route.continue();external.add(url.origin+url.pathname);return route.abort();});return c;}
async function check(name,fn){try{const detail=await fn();results.push({test:name,status:'PASS',...detail});console.log('PASS',name);}catch(e){results.push({test:name,status:'FAIL',detail:e.message});console.log('FAIL',name,e.message);}}
async function math(page){const r=await page.request.get('http://localhost:18080/api/v3/math/pca2?conversation_id='+state.TEST.conversation_id);return r.json();}
async function vote(page,name){const prior=await page.locator('#comment_shower').textContent();const pending=page.waitForResponse(r=>new URL(r.url()).pathname==='/api/v3/votes'&&r.request().method()==='POST');await page.getByRole('button',{name,exact:true}).click();const r=await pending;assert(r.status()===200,'Vote refused');await until(async()=>await page.locator('#comment_shower').textContent()!==prior);}
async function stablePosition(page){const marker=page.getByTestId('participant-self-marker');await marker.waitFor({state:'visible',timeout:25000});let previous='',count=0;return until(async()=>{const t=await marker.getAttribute('transform');if(t===previous)count++;else count=0;previous=t;return count>=6?t:false;});}
function distance(a,b){const x=a.match(/[-+]?\d*\.?\d+(?:e[-+]?\d+)?/gi).map(Number);const y=b.match(/[-+]?\d*\.?\d+(?:e[-+]?\d+)?/gi).map(Number);return Math.hypot(x[0]-y[0],x[1]-y[1]);}
function identity(token){const p=JSON.parse(Buffer.from(token.split('.')[1],'base64url').toString());return JSON.stringify([p.uid,p.pid,p.conversation_id]);}
const desktop=await context({viewport:{width:1280,height:1000}});const p=await desktop.newPage();p.on('pageerror',e=>errors.push(e.message));
await check('AC01/02/05 LIVE introduction and voting without personal-data fields',async()=>{
 await p.goto(state.LIVE.url);await p.getByRole('button',{name:'Agree',exact:true}).waitFor();
 const text=await p.locator('body').innerText();assert(text.includes(spec.title)&&text.includes(spec.question),'Missing title/question');
 for(const paragraph of spec.introduction.split('\n\n'))assert(text.includes(paragraph),'Missing approved introduction paragraph');
 const comments=await (await p.request.get('http://localhost:18080/api/v3/comments?conversation_id='+state.LIVE.conversation_id)).json();
 assert(comments.length===12,'LIVE must contain only twelve seeds');assert(JSON.stringify(comments.map(c=>c.txt).sort())===JSON.stringify([...spec.statements].sort()),'Seed wording changed');
 assert(await p.locator('input[type=email],input[type=password],input[name=hname]').count()===0,'Unnecessary identity fields');
 await p.screenshot({path:path.join(out,'live-desktop.png'),fullPage:true});return {note:'Read-only LIVE page visit; no LIVE vote submitted'};
});
await check('LIVE insufficient-data state',async()=>{await p.locator('#vis_not_yet_label').waitFor({state:'visible',timeout:15000});assert(!(await p.locator('#vis_section').isVisible()),'Empty LIVE map should be hidden');await p.screenshot({path:path.join(out,'live-insufficient-data.png'),fullPage:true});});
await check('AC03/06/07/08 desktop real votes, labelled self marker and movement',async()=>{
 await p.goto(state.TEST.url);await p.getByRole('button',{name:'Agree',exact:true}).waitFor();
 assert(state.TEST.conversation_id!==state.LIVE.conversation_id,'TEST/LIVE identity collision');
 for(let i=0;i<7;i++)await vote(p,i===1?'Disagree':i===2?'Pass / Unsure':'Agree');
 const beforeMath=await math(p);const before=await stablePosition(p);
 assert((await p.getByTestId('participant-self-marker').textContent()).includes('You'),'Missing You label');
 await p.getByTestId('participant-self-marker').scrollIntoViewIfNeeded();await p.screenshot({path:path.join(out,'test-opinion-before.png'),fullPage:true});
 for(let i=0;i<5;i++)await vote(p,i===1?'Agree':'Disagree');
 const afterMath=await until(async()=>{const d=await math(p);return d.math_tick>beforeMath.math_tick?d:false;});
 await until(async()=>distance(before,await p.getByTestId('participant-self-marker').getAttribute('transform'))>1);
 const after=await stablePosition(p);assert(distance(before,after)>1,'Self projection did not materially change after additional recorded votes');
 assert(sum(afterMath['base-clusters'].count)>=7&&afterMath['group-clusters'].length>0,'No populated opinion groups');
 await p.getByTestId('participant-self-marker').scrollIntoViewIfNeeded();await p.screenshot({path:path.join(out,'test-opinion-after.png'),fullPage:true});
 return {before,after,movementPixels:distance(before,after),mathTickBefore:beforeMath.math_tick,mathTickAfter:afterMath.math_tick,participants:sum(afterMath['base-clusters'].count),groups:afterMath['group-clusters'].length};
});
function sum(xs){return xs.reduce((a,b)=>a+b,0);}
await check('Pseudonymous identity persists across refresh',async()=>{
 const key='participant_token_'+state.TEST.conversation_id;const a=await p.evaluate(key=>localStorage.getItem(key),key);assert(a,'Participant token missing');
 await p.reload();await p.getByText("You've voted on all the statements.",{exact:false}).waitFor({timeout:15000});
 const b=await p.evaluate(key=>localStorage.getItem(key),key);assert(identity(a)===identity(b),'Refresh changed participant identity');return {note:'Same browser/profile/origin; no cross-device or voter-eligibility claim'};
});
const mobile=await context({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});const m=await mobile.newPage();m.on('pageerror',e=>errors.push(e.message));
await check('AC04 mobile Chrome viewport and voting',async()=>{
 await m.goto(state.TEST.url);await m.getByRole('button',{name:'Agree',exact:true}).waitFor();
 await m.screenshot({path:path.join(out,'test-mobile-voting.png'),fullPage:true});
 for(const name of ['Agree','Disagree','Pass / Unsure'])await vote(m,name);
 await m.getByTestId('participant-self-marker').waitFor({state:'visible',timeout:25000});
 assert(await m.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Horizontal page overflow on mobile');
 await m.getByTestId('participant-self-marker').scrollIntoViewIfNeeded();await m.screenshot({path:path.join(out,'test-mobile-opinion.png'),fullPage:true});
 return {viewport:'390 × 844, touch-enabled Chrome emulation; physical iOS/Safari not tested'};
});
await check('Third-party analytics disabled in participant page',async()=>{assert(![...external].some(u=>/simpleanalytics|google-analytics|googletagmanager|datadog/.test(u)),'Unexpected analytics request');return {externalRequests:[...external]};});
await browser.close();
await fs.writeFile(path.join(out,'browser-results.json'),JSON.stringify({results,pageErrors:errors,externalRequests:[...external]},null,2)+'\n');
if(results.some(r=>r.status==='FAIL'))process.exitCode=1;
