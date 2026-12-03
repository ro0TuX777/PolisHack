#!/usr/bin/env python3
"""Read-only aggregate snapshot; no participant identifiers or tokens exported."""
import json,re,subprocess
from configure_prd01 import ROOT,STATE
state=json.loads(STATE.read_text())
ids=[state[k]['conversation_id'] for k in ['TEST','LIVE']]
assert all(re.fullmatch('[0-9A-Za-z]+',x) for x in ids)
query="""SELECT json_build_object('conversation_id',z.zinvite,'title',c.topic,'statements',(SELECT count(*) FROM comments x WHERE x.zid=c.zid),'seeds',(SELECT count(*) FROM comments x WHERE x.zid=c.zid AND x.is_seed),'votes',(SELECT count(*) FROM votes v WHERE v.zid=c.zid),'voters',(SELECT count(DISTINCT pid) FROM votes v WHERE v.zid=c.zid),'native_participant_rows',(SELECT count(*) FROM participants p WHERE p.zid=c.zid),'math_rows',(SELECT count(*) FROM math_main m WHERE m.zid=c.zid AND m.math_env='dev')) FROM conversations c JOIN zinvites z ON z.zid=c.zid WHERE z.zinvite IN ('%s','%s') ORDER BY z.zinvite;"""%tuple(ids)
cmd=[str(ROOT.parent/'polis-local'),'exec','-T','postgres','sh','-ec','psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Atc "$1"','sh',query]
r=subprocess.run(cmd,check=True,capture_output=True,text=True)
rows=[json.loads(x) for x in r.stdout.splitlines() if x.strip()]
live=next(x for x in rows if x['conversation_id']==state['LIVE']['conversation_id'])
assert live['votes']==0 and live['voters']==0 and live['statements']==12 and live['seeds']==12,'LIVE isolation invariant failed'
print(json.dumps(rows,indent=2))
