import { chromium } from 'playwright-core';
import fs from 'node:fs';
const state=JSON.parse(fs.readFileSync('hackathon/compact/evidence/hosted-consultations.json'));
const test=state.TEST,base=new URL(test.url).origin;
const people=JSON.parse(fs.readFileSync('scratch/hosted/participants-keepalive.json'));
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
const results=[],external=new Set(),pageErrors=[],mobilePositions=[];
async function check(name,fn){try{await fn();results.push({name,status:'PASS'});}catch(e){results.push({name,status:'FAIL',detail:e.message.split('\n')[0]});}}
async function checkLabelBounds(page){
 const inside=await page.getByTestId('participant-self-marker').evaluate(marker=>{
  const label=marker.querySelector('text').getBoundingClientRect();
  const map=marker.closest('svg').getBoundingClientRect();
  return label.left>=map.left && label.right<=map.right;
 });
 if(!inside)throw Error('You label is clipped by the map viewport');
}
async function context(options={}){
 const c=await browser.newContext(options);
 c.on('page',p=>p.on('pageerror',error=>pageErrors.push(error.message)));
 await c.route('**/*',r=>{const url=new URL(r.request().url());if(url.origin===base)return r.continue();external.add(url.origin+url.pathname);return r.abort();});
 return c;
}
try{
 const desktop=await context({viewport:{width:1280,height:1000}});
 await desktop.addInitScript(({cid,token,origin})=>{if(location.origin===origin)localStorage.setItem('participant_token_'+cid,token);},{cid:test.conversation_id,token:people[0].token,origin:base});
 const page=await desktop.newPage();
 await check('Hosted desktop TEST map and You marker',async()=>{
  await page.goto(test.url,{waitUntil:'domcontentloaded'});
  await page.getByTestId('participant-self-marker').waitFor({state:'visible',timeout:30000});
  await page.waitForFunction(()=>getComputedStyle(document.getElementById('vis_section')).opacity==='1');
  if(!(await page.getByTestId('participant-self-marker').textContent()).includes('You'))throw Error('You label missing');
  await checkLabelBounds(page);
  await page.getByTestId('participant-self-marker').scrollIntoViewIfNeeded();
  await page.screenshot({path:'hackathon/compact/evidence/hosted-desktop-map.png',fullPage:true});
 });
 const mobile=await context({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const m=await mobile.newPage();
 await check('Hosted mobile anonymous Agree, Disagree and Pass',async()=>{
  await m.goto(test.url,{waitUntil:'domcontentloaded'});
  for(const name of ['Agree','Disagree','Pass / Unsure']){
   const prior=await m.locator('#comment_shower').textContent();
   const response=m.waitForResponse(r=>r.url().includes('/api/v3/votes')&&r.request().method()==='POST');
   await m.getByRole('button',{name,exact:true}).click();
   if((await response).status()!==200)throw Error('Vote refused');
   await m.waitForFunction(prior=>document.getElementById('comment_shower').textContent!==prior,prior);
   await m.getByTestId('participant-self-marker').waitFor({state:'visible',timeout:30000});
   await m.waitForTimeout(1800); // native marker animation is 1500 ms
   mobilePositions.push(await m.getByTestId('participant-self-marker').getAttribute('transform'));
  }
  await m.getByTestId('participant-self-marker').waitFor({state:'visible',timeout:30000});
  if(!(await m.getByTestId('participant-self-marker').textContent()).includes('You'))throw Error('Mobile You marker missing');
  if(new Set(mobilePositions).size<2)throw Error('Self marker did not move after recorded votes');
  await checkLabelBounds(m);
  await m.getByTestId('participant-self-marker').scrollIntoViewIfNeeded();
  await m.screenshot({path:'hackathon/compact/evidence/hosted-mobile-map.png',fullPage:true});
 });
 await check('Hosted native synthetic aggregate report',async()=>{
  const c=await context();const p=await c.newPage();
  await p.goto(base+'/report/'+test.report_id,{waitUntil:'domcontentloaded'});
  await p.getByText('Raw Data Export (Restricted)',{exact:true}).waitFor({timeout:30000});
 });
 await check('Raw CSV denies anonymous and non-owner TEST participant',async()=>{
  const url=base+'/api/v3/reportExport/'+test.report_id+'/comments.csv';
  for(const headers of [{},{Authorization:'Bearer '+people[0].token}]){
   const r=await fetch(url,{headers});if(r.status!==403)throw Error('Unexpected export status '+r.status);
  }
 });
 await check('No browser runtime errors',async()=>{if(pageErrors.length)throw Error(pageErrors.join('; '));});
 await check('No participant analytics requests',async()=>{
  if([...external].some(u=>/simpleanalytics|google-analytics|googletagmanager|datadog/.test(u)))throw Error('Analytics request present');
 });
}finally{
 await browser.close();
 const result={results,externalRequests:[...external],pageErrors,mobileMarkerPositions:mobilePositions,checked_at:new Date().toISOString(),scope:'Hosted TEST only, verified HTTPS; mobile Chrome emulation. No LIVE voting or owner credential access. Authenticated-owner CSV download is not exercised by this harness.'};
 fs.writeFileSync('hackathon/compact/evidence/hosted-browser-results.json',JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2));
}
if(results.some(r=>r.status==='FAIL'))process.exitCode=1;
