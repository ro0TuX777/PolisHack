#!/usr/bin/env python3
"""Validate PRD-01 config, moderation and export permissions; mutations TEST only."""
import csv,io,json,time,urllib.error,urllib.request
from pathlib import Path
from configure_prd01 import ROOT,STATE,SPEC,request,admin_token,BASE
state=json.loads(STATE.read_text());test=state['TEST'];live=state['LIVE'];owner=admin_token()
assert test['conversation_id']!=live['conversation_id']
results=[]
def check(name,fn):
    try:
        detail=fn() or {};results.append({'test':name,'status':'PASS',**detail});print('PASS',name,flush=True)
    except Exception as e:
        results.append({'test':name,'status':'FAIL','detail':str(e)});print('FAIL',name,str(e),flush=True)
def raw_export(file,token):
    r=urllib.request.Request(BASE+'/api/v3/reportExport/'+test['report_id']+'/'+file,headers={'Authorization':'Bearer '+token} if token else {})
    try:
        with urllib.request.urlopen(r,timeout=20) as response:return response.status,response.read().decode()
    except urllib.error.HTTPError as e:return e.code,''
def configuration():
    for kind in ['TEST','LIVE']:
        cid=state[kind]['conversation_id'];c=request('GET','/api/v3/conversations?conversation_id='+cid,token=owner)
        assert c['vis_type']==1 and c['strict_moderation'] and c['write_type']==1
        assert not c['auth_needed_to_vote'] and not c['auth_needed_to_write'] and not c['is_data_open']
        assert c['subscribe_type']==0
        comments=request('GET','/api/v3/comments?conversation_id='+cid,token=owner)
        seeds=[x for x in comments if x['is_seed']]
        assert sorted(x['txt'] for x in seeds)==sorted(SPEC['statements'])
    return {'approved_seed_statements':12,'registration_required':False}
check('AC01/02/05 exact configuration and seeds',configuration)
participant=json.loads((ROOT/'scratch/hackathon/test-participants.json').read_text())[0]['token']
def moderation():
    cid=test['conversation_id'];text='SYNTHETIC TEST ONLY — moderation qualification '+str(int(time.time()))
    submitted=request('POST','/api/v3/comments',{'conversation_id':cid,'txt':text},participant)
    tid=submitted['tid']
    public=request('GET','/api/v3/comments?conversation_id='+cid)
    assert not any(x['tid']==tid for x in public),'Pending statement leaked to participant listing'
    queue=request('GET','/api/v3/comments?conversation_id='+cid+'&moderation=true',token=owner)
    row=next(x for x in queue if x['tid']==tid);assert row['mod']==0
    request('PUT','/api/v3/comments',{'conversation_id':cid,'tid':tid,'active':True,'mod':1,'is_meta':False,'velocity':1},owner)
    public=request('GET','/api/v3/comments?conversation_id='+cid)
    assert any(x['tid']==tid for x in public),'Approved statement unavailable'
    return {'test_tid':tid,'pending_hidden':True,'approved_visible':True}
check('Participant submission held for moderation',moderation)
def exports():
    roles=[('anonymous',None),('participant',participant),('unrelated-oidc',admin_token('moderator@polis.test')),('owner',owner)]
    statuses=[]
    for role,token in roles:
        for file in ['votes.csv','comments.csv','participant-votes.csv','participant-importance.csv','summary.csv','comment-groups.csv','comment-clusters.csv']:
            status,body=raw_export(file,token);assert status==(200 if role=='owner' else 403),(role,file,status)
            statuses.append({'role':role,'file':file,'status':status})
    (ROOT/'hackathon/evidence/export-permissions.json').write_text(json.dumps(statuses,indent=2)+'\n')
    status,body=raw_export('comments.csv',owner);rows=list(csv.DictReader(io.StringIO(body)))
    assert len(rows)>=12
    assert {'agrees','disagrees','passes'}.issubset(rows[0]),list(rows[0])
    for row in rows:
        for field in ['agrees','disagrees','passes']:assert int(row[field])>=0
    return {'permission_checks':len(statuses),'comment_rows':len(rows),'count_columns':['agrees','disagrees','passes']}
check('AC10 authenticated statement statistics and access-controlled exports',exports)
def insights():
    data=request('GET','/api/v3/math/pca2?conversation_id='+test['conversation_id'])
    assert len(data['group-clusters'])>=2 and sum(data['base-clusters']['count'])>=24
    assert data['group-votes'] and data['repness'] and 'group-aware-consensus' in data
    return {'participants':sum(data['base-clusters']['count']),'groups':len(data['group-clusters']),'math_tick':data['math_tick'],'data_keys':['group-votes','repness','consensus','group-aware-consensus']}
check('AC09/11 native opinion groups and consensus data',insights)
(ROOT/'hackathon/evidence/api-results.json').write_text(json.dumps(results,indent=2)+'\n')
if any(x['status']=='FAIL' for x in results):raise SystemExit(1)
