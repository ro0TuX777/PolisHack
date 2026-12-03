#!/usr/bin/env python3
"""Synthetic activity ONLY for the registry's explicitly marked TEST conversation."""
import json,os
from pathlib import Path
from configure_prd01 import ROOT,STATE,request,admin_token

def main():
    state=json.loads(STATE.read_text());test=state['TEST'];live=state['LIVE']
    assert test['conversation_id']!=live['conversation_id']
    cid=test['conversation_id'];token=admin_token()
    conv=request('GET','/api/v3/conversations?conversation_id='+cid,token=token)
    assert 'SYNTHETIC ONLY' in conv['topic'], 'Refusing synthetic activity without TEST label'
    result=ROOT/'scratch/hackathon/test-participants.json'
    if result.exists():
        print('Existing synthetic activity retained; no duplicate generation.');return
    people=[]
    for i in range(24):
        pt=None;votes=[]
        # Three intentionally different test patterns with a few shared positions.
        pattern=[-1,-1,1,1,-1,-1,1,1,-1,-1,1,1] if i<8 else ([1,1,-1,-1,1,-1,-1,1,-1,-1,1,1] if i<16 else [-1,1,1,-1,1,-1,1,-1,-1,0,1,0])
        for j,tid in enumerate(test['seed_tids']):
            value=pattern[j]
            if i%7==0 and j%5==0:value=0
            response=request('POST','/api/v3/votes',{'conversation_id':cid,'tid':tid,'vote':value,'lang':'en'},pt)
            pt=response.get('auth',{}).get('token',pt)
            assert pt,'No participant token received'
            votes.append(value)
        people.append({'index':i,'token':pt,'votes':votes})
    with os.fdopen(os.open(result,os.O_WRONLY|os.O_CREAT|os.O_EXCL,0o600),'w') as stream:
        json.dump(people,stream)
    report=request('POST','/api/v3/reports',{'conversation_id':cid,'mod_level':0},token)
    test['report_id']=report['report_id'];STATE.write_text(json.dumps(state,indent=2)+'\n')
    print('TEST only:',len(people),'synthetic participants,',len(people)*12,'votes; report created')
if __name__=='__main__':main()
