> Current hosted status, 4 December 2026: public administrator sign-in is active at https://http--polis-web--yxmzvxbl74fy.code.run/signin . Web and math are running from hackathon-demo, native schema checks report 43 ready, and the browser Sign In button reaches Auth0. Real owner login and hosted LIVE/TEST consultation acceptance remain pending. See NORTHFLANK_READINESS.md for current evidence. The checkpoint record below predates activation.

> Update, 4 December 2026: the earlier paid inventory is superseded by the owner-approved free-only compact design. US Central project and private 512 MiB PostgreSQL/4 GiB disk are created; two private application service configurations are created and paused, with Auth0 configured; hosted builds and end-to-end acceptance remain pending. Australia is not free-eligible. See NORTHFLANK_READINESS.md and hackathon/compact/ for current evidence and gates. Public launch is not approved.

# Local deployment and CP04 hosted design

## Local baseline

Pinned source: `.hackathon/upstream` (see architecture assessment). Local secrets: `.env`, `server/keys/`, `.local-certs/`. Env file/private JWT key mode 0600. Do not publish these files or the development OIDC service.

Use the wrapper `.hackathon/polis-local` from this workspace. It applies upstream base, development and self-hosted overlays, followed by the local isolation overlay.

```sh
.hackathon/polis-local build postgres
.hackathon/polis-local up -d --wait postgres
.hackathon/polis-local exec -T postgres sh -ec 'export DATABASE_URL="host=/var/run/postgresql user=$POSTGRES_USER dbname=$POSTGRES_DB sslmode=disable"; export POLIS_MIGRATIONS_DIR=/migrations; polis-migrate apply; polis-migrate check'
.hackathon/polis-local build server file-server client-participation-alpha nginx-proxy oidc-simulator math-python
.hackathon/polis-local up -d postgres server file-server client-participation-alpha nginx-proxy oidc-simulator math-python db-backup
.hackathon/polis-local ps
.hackathon/polis-local logs --tail 100 server math-python
.hackathon/polis-local stop
.hackathon/polis-local start
```

Recovery: inspect logs, start/check PostgreSQL first, apply only pending migrations using the above command, then restart the application. `stop` and `down` without `-v` preserve volumes; never reset or delete database volumes. Upstream backup guidance: `docs/self-hosting-upgrades.md`. Use the wrapper's config consistently; generic `make start` omits the isolation overlay.

Intended local URLs: http://localhost:18080 and OIDC https://localhost:3000. The backend workflow is qualified with synthetic data; browser UI/rendering is still unqualified. Only loopback ports are published. Certificate generation is complete, but interactive browser trust remains unresolved. Root CA path: `.hackathon/upstream/.local-certs/rootCA.pem`; never share its private key.

## CP04 — proposed Northflank inventory (not provisioned)

Status: BLOCKED for account-specific validation and resource approval. No Northflank CLI or connected tool was found. Plugin search returned no match; further integrations may exist in the plugin directory. No cloud account, allowance, existing project, region or billing state was inspected.

Preserve upstream service separation initially:

| Resource | Build context / Dockerfile / target | Provisional vCPU / RAM | Access |
|---|---|---|---|
| API server | repo root / server/Dockerfile / prod | 1 / 2 GB | Private |
| Static clients | repo root / file-server/Dockerfile / final stage | 0.5 / 1 GB | Private |
| Participation alpha | repo root / client-participation-alpha/Dockerfile / final stage | 0.5 / 1 GB | Private |
| nginx gateway | file-server / nginx.Dockerfile / final stage | 0.5 / 1 GB | Public HTTP behind managed HTTPS |
| Python math | delphi / Dockerfile / final; extra queue-rs build context | 1 / 2 GB | Private worker |
| PostgreSQL 17 addon | Managed persistent database, initially 10 GiB | 0.5 / 1 GB | Private TLS |
| Migration job | repo root / queue-rs/polis-migrate/Dockerfile | Short-lived; verify CLI invocation | Private |

These are initial sizing hypotheses for 50 concurrent synthetic participants, not benchmark results. Total continuous capacity: 4 vCPU / 8 GB. At the published compute-plan rates, indicative continuous compute is USD 96/month; 10 GiB storage adds about USD 1.17/month, before backups, builds, network, tax and transient jobs. Approximate compute for 24 hours is USD 3.20. Actual minimum addon sizes, plan eligibility and charges must be checked in the account. Resource creation is not authorized by this estimate.

The public pricing page lists Sandbox as 2 services, 2 jobs, 1 database and up to USD 20/month of cloud resources, with a payment method required. This candidate has five application services and exceeds that service count. Do not provision it under the zero-spend instruction. Alternatives for owner evaluation: available existing account credits/allowance, approved time-limited paid deployment, or packaging web processes into one service plus a math service and database. The last requires deployment engineering and memory testing; it is not an implemented or proven free option. Omitting math would fail the agreed demo requirements.

## Hosting preparation gates

- Use `polis-hackathon`, isolated from existing account projects. Inspect available regions and confirm acceptable data residency before creation.
- Translate Docker build contexts/targets individually; Compose is not a direct deployment artifact. Verify support for the Delphi named queue-rs build context, or prepare a minimal equivalent root-context Dockerfile before approval. Native Northflank build architecture must be verified; local ARM success does not prove hosted compatibility.
- Inject database TLS credentials, participant signing keys and OIDC secrets via platform secrets/mounts. Never reuse simulator accounts or local example credentials. Real OIDC callback/logout/origin configuration requires the chosen public hostname.
- Expose only the gateway; replace Compose DNS names with private service names and adjust gateway upstream configuration. Terminate public HTTPS on Northflank. Ensure application secure cookies, forwarded protocol and public frontend build values reflect HTTPS.
- Set API MATH_ENV=python and poller MATH_PYTHON_ENV=python, MATH_POLLER_ALLOW_HOSTNAME_IDENTITY=1, explicit measured memory cap. One worker initially; no speculative routing/large-worker features.
- Run `polis-migrate apply` and `check` as a controlled job before app rollout. Verify managed PostgreSQL role/extension privileges first. Preserve migration history; backup before upgrades.
- Readiness: PostgreSQL readiness; API `/api/v3/testConnection` plus `/api/v3/testDatabase` (both verified in server source); gateway/client page loads; worker heartbeat/logs and freshness of math rows. Confirm actual route support before configuring probes; do not assume `/health` exists in the Node API.
- Persist PostgreSQL and backups. No persistent frontend disk is needed. Confirm any required worker recovery state. Keep advanced analytics, object storage and external paid AI disabled until explicitly required.
- Build from `hackathon-demo` after local qualification and owner approval. `hackathon-dev` must not auto-deploy. Pin image digests; keep previous validated images/config and a verified database backup. Database rollback needs a separate compatibility assessment; switching images is not a database rollback.
- Repeat CP03 plus HTTPS, permissions, external-network, mobile/desktop, redeploy persistence and controlled 50-user activity tests before the demo.

Sources reviewed 4 December 2026: [Northflank pricing](https://northflank.com/pricing), [build and deploy](https://northflank.com/docs/v1/application/getting-started/build-and-deploy-your-code), [Dockerfile builds](https://northflank.com/docs/v1/application/build/build-with-a-dockerfile), [PostgreSQL](https://northflank.com/docs/v1/application/databases-and-persistence/deploy-databases-on-northflank/deploy-postgresql-on-northflank), [ports](https://northflank.com/docs/v1/application/network/configure-ports), [CLI](https://northflank.com/docs/v1/api/use-the-cli).

Current synthetic consultation: http://localhost:18080/6jzvaaz3id ; alpha: http://localhost:18080/alpha/6jzvaaz3id . Administrator page: http://localhost:18080/home . Local test login is documented in upstream README; browser OIDC certificate trust remains pending. Do not reuse local test credentials when hosting.

## PRD-01 update

The workspace wrapper delegates to tracked `hackathon/local`, which includes `hackathon/compose.local.yml` and `hackathon/compose.prd01.yml`. The report service URL is forwarded at build time for port 18080. The selected legacy-only hosted candidate can omit alpha after gateway adaptation: four application services plus PostgreSQL/migration job, provisional 3.5 vCPU/7 GB, USD 84/month compute plus disk before other charges, pending actual account verification and approval. No new resource/spend/public-deployment approval is implied.

LIVE: http://localhost:18080/9tdmki2xse . TEST: http://localhost:18080/8ewrfr9j54 . No synthetic LIVE votes. Local QR and detailed guarded rollback instructions are in `.hackathon/upstream/hackathon/`. Hosted rollout/rollback remains blocked.
