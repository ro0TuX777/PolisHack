import {chromium} from 'playwright-core';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const manifest=JSON.parse(await fs.readFile(path.join(root,'scratch/compact/manifest.json'),'utf8'));
const people=JSON.parse(await fs.readFile(path.join(root,'scratch/compact/participants.json'),'utf8'));
const out=path.join(root,'hackathon/compact/evidence');
const b=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
const results=[];const external=new Set();
function assert(x,message){if(!x)throw new Error(message);}
async function check(test,fn){try{await fn();results.push({test,status:'PASS'});console.log('PASS',test);}catch(e){results.push({test,status:'FAIL',detail:e.message});console.log('FAIL',test,e.message);}}
async function context(options={},allowOidcAssets=false){
 const c=await b.newContext({ignoreHTTPSErrors:true,extraHTTPHeaders:{'X-Forwarded-Proto':'https'},...options});
 await c.route('**/*',r=>{const u=new URL(r.request().url());if(u.hostname==='localhost'||(allowOidcAssets&&u.hostname==='cdn.auth0.com'&&u.pathname==='/js/auth0/9.19.0/auth0.js'))return r.continue();external.add(u.origin+u.pathname);return r.abort();});return c;
}
try {
 const c=await context({viewport:{width:1280,height:1000}});
 await c.addInitScript(({cid,token})=>localStorage.setItem('participant_token_'+cid,token),{cid:manifest.conversation_id,token:people[0].token});
 const p=await c.newPage();
 await check('Desktop native participant map through compact API/static service',async()=>{
  await p.goto(manifest.url);await p.getByTestId('participant-self-marker').waitFor({state:'visible',timeout:25000});
  await p.waitForFunction(()=>getComputedStyle(document.getElementById('vis_section')).opacity==='1');
  assert((await p.getByTestId('participant-self-marker').textContent()).includes('You'),'Missing You marker');
  await p.getByTestId('participant-self-marker').scrollIntoViewIfNeeded();await p.screenshot({path:path.join(out,'desktop-map.png'),fullPage:true});
 });
 const m=await context({viewport:{width:390,height:844},isMobile:true,hasTouch:true});const mobile=await m.newPage();
 await check('Mobile anonymous voting and map through compact service',async()=>{
  await mobile.goto(manifest.url);await mobile.getByRole('button',{name:'Agree',exact:true}).waitFor();
  for(const name of ['Agree','Disagree','Pass / Unsure']){
   const prior=await mobile.locator('#comment_shower').textContent();const response=mobile.waitForResponse(r=>r.url().includes('/api/v3/votes')&&r.request().method()==='POST');
   await mobile.getByRole('button',{name,exact:true}).click();assert((await response).status()===200,'Vote refused');
   await mobile.waitForFunction(prior=>document.getElementById('comment_shower').textContent!==prior,prior);
  }
  await mobile.getByTestId('participant-self-marker').waitFor({state:'visible',timeout:25000});
  await mobile.waitForFunction(()=>getComputedStyle(document.getElementById('vis_section')).opacity==='1');
  assert(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Horizontal overflow');
  await mobile.getByTestId('participant-self-marker').scrollIntoViewIfNeeded();await mobile.screenshot({path:path.join(out,'mobile-map.png'),fullPage:true});
 });
 await check('Administrator login, native report and authenticated export',async()=>{
  assert(process.env.POLIS_LOCAL_ADMIN_PASSWORD,'Inject local fixture password');
  const admin=await context({viewport:{width:1280,height:1000}},true);const a=await admin.newPage();
  await a.goto('http://localhost:18081/signin');await a.getByRole('button',{name:'Sign In',exact:true}).click();
  await a.getByRole('textbox',{name:'Email address'}).fill('admin@polis.test');await a.getByLabel('Password',{exact:true}).fill(process.env.POLIS_LOCAL_ADMIN_PASSWORD);
  await a.getByRole('button',{name:'Sign in',exact:true}).click();await a.waitForURL('http://localhost:18081/**',{timeout:20000});
  await a.getByText('[TEST — COMPACT COST QUALIFICATION]',{exact:false}).waitFor({timeout:20000});
  await a.goto('http://localhost:18081/report/'+manifest.report_id);await a.getByText('Raw Data Export (Restricted)',{exact:true}).waitFor({timeout:25000});
  const pending=a.waitForEvent('download');await a.locator('a[href$="/comments.csv"]').click();const download=await pending;
  const file=path.join(root,'scratch/compact/comments.csv');await download.saveAs(file);const csv=await fs.readFile(file,'utf8');assert(csv.split('\n')[0].includes('passes'),'Missing Pass count');
  await a.screenshot({path:path.join(out,'admin-report.png'),fullPage:true});
 });
 await check('No external analytics requests',async()=>assert(![...external].some(u=>/simpleanalytics|google-analytics|googletagmanager|datadog/.test(u)),'Analytics request present'));
} finally {await b.close();await fs.writeFile(path.join(out,'browser-results.json'),JSON.stringify({results,externalRequests:[...external],scope:'Local production-mode containers; X-Forwarded-Proto simulates the managed HTTPS ingress. Development OIDC is local only.'},null,2)+'\n');}
if(results.some(x=>x.status==='FAIL'))process.exitCode=1;
