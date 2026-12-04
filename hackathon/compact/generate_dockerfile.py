#!/usr/bin/env python3
"""Compose upstream-supported build stages into one web/API runtime image."""
from pathlib import Path
import re
root=Path(__file__).resolve().parents[2]
# parents: compact -> hackathon -> repository
api=(root/'server/Dockerfile').read_text()
api=re.sub(r'FROM (\S+) as base',r'FROM \1 AS api-base',api,flags=re.I)
api=re.sub(r'FROM base as dev','FROM api-base AS api-dev',api,flags=re.I)
api=re.sub(r'FROM base as prod','FROM api-base AS api-build',api,flags=re.I)
static=(root/'file-server/Dockerfile').read_text()
starts=list(re.finditer(r'^FROM [^\n]+$',static,re.M))
last=starts[-1]
static=static[:last.end()]+' AS static-build'+static[last.end():]
runtime='''
# One Northflank service: native API and native static-file server.
FROM api-build AS compact
RUN apk add --no-cache tini
COPY --from=static-build /app /static
COPY hackathon/compact/start.sh /usr/local/bin/polis-compact
RUN chmod 755 /usr/local/bin/polis-compact
ENV NODE_ENV=production API_SERVER_PORT=5000 STATIC_FILES_HOST=127.0.0.1 \\
    STATIC_FILES_PORT=8080 STATIC_FILES_ADMIN_PORT=8080 STATIC_FILES_PARTICIPATION_PORT=8080 \\
    DD_TRACE_ENABLED=false
EXPOSE 5000
HEALTHCHECK --interval=10s --start-period=60s --timeout=5s --retries=6 CMD node -e "Promise.all(['http://127.0.0.1:5000/api/v3/testDatabase','http://127.0.0.1:8080/index_admin.html'].map(async u=>{const r=await fetch(u,{headers:{'x-forwarded-proto':'https'}});if(!r.ok)throw Error(r.status)})).catch(()=>process.exit(1))"
ENTRYPOINT ["/sbin/tini", "--", "/usr/local/bin/polis-compact"]
'''
(root/'hackathon/compact/Dockerfile').write_text(api+'\n'+static+'\n'+runtime)
ignore='\n'.join(line.rstrip() for line in (root/'.dockerignore').read_text().splitlines())+'\n'+'\nserver/keys/\n.local-certs/\nscratch/\nhackathon/evidence/\nhackathon/compact/evidence/\n**/__pycache__/\n'
(root/'hackathon/compact/Dockerfile.dockerignore').write_text(ignore)
print('Generated compact Dockerfile from upstream API/static Dockerfiles')
# Adapt only COPY source roots so the math image also builds from one Git root
# without Northflank-specific named build contexts. Preserve upstream stages.
math=(root/'delphi/Dockerfile').read_text()
lines=[]
for line in math.splitlines():
    stripped=line.strip()
    if stripped=='COPY --from=queue-rs . .':
        line='COPY queue-rs/ ./'
    elif stripped.startswith('COPY ') and not stripped.startswith('COPY --from='):
        parts=stripped.split()
        line='COPY '+' '.join('delphi/'+source for source in parts[1:-1])+' '+parts[-1]
    lines.append(line)
# Avoid duplicating large wheels in the builder cache on small local disks.
math='\n'.join(lines).replace('uv pip install', 'uv pip install --no-cache')+'\n\nFROM final AS math\nCMD ["python", "scripts/math_poller.py"]\n'
(root/'hackathon/compact/math.Dockerfile').write_text(math)
(root/'hackathon/compact/math.Dockerfile.dockerignore').write_text(ignore)
# The native migration runner, adapted to a repository-root Git build context.
migrate=(root/'server/Dockerfile-db').read_text()
migrate=migrate.replace('COPY --from=queue-rs . .','COPY queue-rs/ ./')
migrate=migrate.replace('COPY ./postgres/','COPY server/postgres/')
migrate+='''
COPY hackathon/compact/migrate.sh /usr/local/bin/polis-migrate-cloud
COPY hackathon/compact/migration-grants.sql /app-grants.sql
CMD ["sh", "/usr/local/bin/polis-migrate-cloud"]
'''
(root/'hackathon/compact/migrate.Dockerfile').write_text(migrate)
(root/'hackathon/compact/migrate.Dockerfile.dockerignore').write_text(ignore)
