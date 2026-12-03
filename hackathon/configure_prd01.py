#!/usr/bin/env python3
"""Configure dedicated local PRD-01 consultations without casting any votes.

Requires the local upstream OIDC simulator. Never points at a hosted system.
Registry defaults to ignored local state; reruns verify existing exact seeds.
"""
import getpass,gzip,json,os,ssl,urllib.request,urllib.parse
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
SPEC=json.loads((ROOT/'hackathon/prd01.json').read_text())
STATE=ROOT/'scratch/hackathon/prd01-consultations.json'
BASE='http://localhost:18080'
CTX=ssl.create_default_context(cafile=str(ROOT/'.local-certs/rootCA.pem'))
def request(method,path,data=None,token=None,origin=BASE):
    headers={'Content-Type':'application/json'}
    if token:headers['Authorization']='Bearer '+token
    r=urllib.request.Request(origin+path,data=None if data is None else json.dumps(data).encode(),headers=headers,method=method)
    with urllib.request.urlopen(r,context=CTX,timeout=25) as res:
        raw=res.read()
        if raw.startswith(b'\x1f\x8b'):raw=gzip.decompress(raw)
        return json.loads(raw) if raw else None

_local_password=None
def admin_token(user='admin@polis.test'):
    global _local_password
    if _local_password is None:
        _local_password=os.environ.get('POLIS_LOCAL_ADMIN_PASSWORD') or getpass.getpass('Local OIDC test password: ')
    return request('POST','/oauth/token',{'grant_type':'password','username':user,'password':_local_password,'audience':'users','client_id':'dev-client-id','scope':'openid profile email'},origin='https://localhost:3000')['access_token']

def main():
    token=admin_token()
    state=json.loads(STATE.read_text()) if STATE.exists() else {}
    STATE.parent.mkdir(parents=True,exist_ok=True)
    for kind in ['TEST','LIVE']:
        title=SPEC['title'] if kind=='LIVE' else '[TEST — SYNTHETIC ONLY] '+SPEC['title']
        description=SPEC['question']+'\n\n'+SPEC['introduction']
        if kind=='TEST':description='SYNTHETIC ENGINEERING TEST ONLY — not real consultation responses.\n\n'+description
        if kind not in state:
            conv=request('POST','/api/v3/conversations',{'topic':title,'description':description,'is_anon':True,'strict_moderation':True,'profanity_filter':False,'spam_filter':False,'is_data_open':False,'is_active':True},token)
            state[kind]={'conversation_id':conv['conversation_id']}
            STATE.write_text(json.dumps(state,indent=2)+'\n')
        cid=state[kind]['conversation_id']
        request('PUT','/api/v3/conversations',{'conversation_id':cid,'topic':title,'description':description,'vis_type':1,'help_type':1,'write_type':1,'subscribe_type':0,'strict_moderation':True,'auth_needed_to_vote':False,'auth_needed_to_write':False,'auth_opt_allow_3rdparty':False,'is_data_open':False,'is_anon':True},token)
        comments=request('GET','/api/v3/comments?'+urllib.parse.urlencode({'conversation_id':cid,'moderation':'true'}),token=token)
        for text in SPEC['statements']:
            matches=[c for c in comments if c['txt']==text]
            if not matches:
                # Deliberately omit the optional `vote` argument.
                request('POST','/api/v3/comments',{'conversation_id':cid,'txt':text,'is_seed':True},token)
            elif len(matches)!=1:raise RuntimeError('Duplicate approved seed detected; no deletion attempted')
        comments=request('GET','/api/v3/comments?'+urllib.parse.urlencode({'conversation_id':cid,'moderation':'true'}),token=token)
        seeds=[c for c in comments if c.get('is_seed')]
        assert sorted(c['txt'] for c in seeds)==sorted(SPEC['statements'])
        state[kind].update({'url':BASE+'/'+cid,'seed_tids':[c['tid'] for c in sorted(seeds,key=lambda c:c['tid'])]})
        STATE.write_text(json.dumps(state,indent=2)+'\n')
        print(kind,cid,len(seeds),'exact seed statements; configuration verified')
if __name__=='__main__':main()
