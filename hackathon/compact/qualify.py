#!/usr/bin/env python3
"""Controlled 50-client synthetic qualification of isolated low-cost containers."""
import concurrent.futures,gzip,json,os,statistics,time,urllib.request,urllib.error,ssl,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
sys.path.insert(0,str(ROOT/'hackathon'))
from configure_prd01 import admin_token,SPEC
BASE='http://localhost:18081'
OUT=ROOT/'hackathon/compact/evidence';OUT.mkdir(exist_ok=True)
SCRATCH=ROOT/'scratch/compact';SCRATCH.mkdir(parents=True,exist_ok=True)

def req(method,path,data=None,token=None):
    headers={'Content-Type':'application/json','X-Forwarded-Proto':'https'}
    if token:headers['Authorization']='Bearer '+token
    r=urllib.request.Request(BASE+path,data=None if data is None else json.dumps(data).encode(),headers=headers,method=method)
    start=time.perf_counter()
    try:
        with urllib.request.urlopen(r,timeout=60) as resp:
            raw=resp.read()
            if raw.startswith(b'\x1f\x8b'):raw=gzip.decompress(raw)
            return json.loads(raw),time.perf_counter()-start
    except urllib.error.HTTPError as e:raise RuntimeError(f'{method} {path.split("?")[0]}: HTTP {e.code}') from None

def main():
    owner=admin_token()
    conv,_=req('POST','/api/v3/conversations',{'topic':'[TEST — COMPACT COST QUALIFICATION] '+SPEC['title'],'description':'SYNTHETIC TEST ONLY. Isolated low-resource deployment qualification.','is_anon':True,'strict_moderation':True,'is_data_open':False,'profanity_filter':False,'spam_filter':False},owner)
    cid=conv['conversation_id']
    req('PUT','/api/v3/conversations',{'conversation_id':cid,'vis_type':1,'write_type':1,'help_type':1,'auth_needed_to_vote':False,'auth_needed_to_write':False,'subscribe_type':0,'is_data_open':False},owner)
    tids=[req('POST','/api/v3/comments',{'conversation_id':cid,'txt':text,'is_seed':True},owner)[0]['tid'] for text in SPEC['statements']]
    (SCRATCH/'manifest.json').write_text(json.dumps({'conversation_id':cid,'url':BASE+'/'+cid}))
    def participant(index):
        token=None;latencies=[]
        for j,tid in enumerate(tids):
            vote=0 if j==2 else (-1 if (index%3)==(j%3) else 1)
            data,latency=req('POST','/api/v3/votes',{'conversation_id':cid,'tid':tid,'vote':vote,'lang':'en'},token)
            token=data.get('auth',{}).get('token',token)
            assert token
            latencies.append(latency)
        return {'token':token,'latencies':latencies}
    started=time.perf_counter();people=[];errors=[]
    with concurrent.futures.ThreadPoolExecutor(max_workers=50) as pool:
        futures=[pool.submit(participant,i) for i in range(50)]
        for future in concurrent.futures.as_completed(futures):
            try:people.append(future.result())
            except Exception as e:errors.append(str(e))
    duration=time.perf_counter()-started
    with os.fdopen(os.open(SCRATCH/'participants.json',os.O_WRONLY|os.O_CREAT|os.O_TRUNC,0o600),'w') as stream:json.dump(people,stream)
    samples=sorted(x for p in people for x in p['latencies'])
    data={};deadline=time.monotonic()+60
    while time.monotonic()<deadline:
        data,_=req('GET','/api/v3/math/pca2?conversation_id='+cid)
        n=sum(data.get('base-clusters',{}).get('count',[])) if isinstance(data,dict) else 0
        if n>=50 and len(data.get('group-clusters',[]))>=2:break
        time.sleep(1)
    report,_=req('POST','/api/v3/reports',{'conversation_id':cid,'mod_level':0},owner)
    manifest=json.loads((SCRATCH/'manifest.json').read_text());manifest['report_id']=report['report_id'];(SCRATCH/'manifest.json').write_text(json.dumps(manifest))
    result={'status':'PASS' if len(people)==50 and not errors and n>=50 else 'FAIL','participants_completed':len(people),'vote_requests_completed':len(samples),'errors':errors,'elapsed_seconds':round(duration,3),'latency_seconds':{'p50':round(statistics.median(samples),3) if samples else None,'p95':round(samples[int(.95*(len(samples)-1))],3) if samples else None,'max':round(max(samples),3) if samples else None},'math_participants':n,'groups':len(data.get('group-clusters',[])),'limits':{'web':{'memoryMiB':512,'cpu':.2},'math':{'memoryMiB':512,'cpu':.2},'postgres':{'memoryMiB':256,'cpu':.1}},'scope':'Isolated local compact TEST database; no LIVE writes; burst test, not a production capacity guarantee'}
    (OUT/'load-results.json').write_text(json.dumps(result,indent=2)+'\n');print(json.dumps(result,indent=2))
    if result['status']!='PASS':raise SystemExit(1)
if __name__=='__main__':main()
