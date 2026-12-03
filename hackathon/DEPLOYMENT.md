# Deployment and rollback

## Current local deployment

Docker Engine 29.9.3 aarch64 / Compose 2.32.4 on the shared ARM64 Mac. All application services are isolated under `polis-hackathon-local`. Only loopback ports 18080/18443 (gateway) and 3000 (development OIDC) are published. Database/debugger/internal service ports are private. Do not use generic `make start` for this configured instance: use `hackathon/local` so the isolation and report-origin overlays apply.

Secrets/configuration remain untracked: `.env`, `server/keys`, `.local-certs`, scratch participant-token state. PostgreSQL volumes and backup volume remain persistent. No destructive reset or database migration change was made.

Local build/start/stop:

```sh
hackathon/local build server file-server
hackathon/local up -d --no-build --pull never server file-server
hackathon/local ps
hackathon/local logs --tail 100 server math-python
hackathon/local stop
hackathon/local start
```

A full PostgreSQL/API/math restart was exercised; consultation counts were unchanged. The upstream migration runner reports 43 ready migrations. Dev server source is mounted: the container image alone is not an immutable representation of the active code. Record the Git SHA with local image tags.

Before future changes, retain a consistent backup using the upstream `docs/self-hosting-upgrades.md` procedure and save the current validated Git SHA plus image IDs. Never use `down -v`, refresh-db or another reset. To recover application code, create a new checkout/worktree at the validated SHA, securely reuse the required env/key/cert configuration and persistent project volume, stop the original project and start the recovery checkout with the same wrapper. Verify migrations and consultation counts first. This code recovery procedure is documented; an actual alternate-checkout rollback has not been rehearsed. Do not roll publicly back to upstream's unrestricted CSV behavior.

## Reduced Northflank candidate — not provisioned

PRD-01 selects legacy participation, so the Astro/alpha service can be omitted after removing/repointing its gateway upstream references. The hosted candidate is therefore four application services: Node API (1 vCPU/2 GB), file-server (0.5/1 GB), nginx gateway (0.5/1 GB), Python math (1/2 GB), plus PostgreSQL 17 (0.5/1 GB, initially 10 GiB disk) and a migration job. Preserve existing Dockerfile targets/contexts; Delphi/math requires its named queue-rs build context or an equivalent reviewed Dockerfile adaptation.

Provisional continuous footprint: 3.5 vCPU/7 GB. Using the published plans reviewed in HACKATHON_DEPLOYMENT.md, indicative compute is USD 84/month plus about USD 1.17/month for 10 GiB disk, before other charges/taxes; roughly USD 2.80 compute for 24 hours. This is a sizing hypothesis, not a 50-user load-test result. Current account plans, PostgreSQL sizes, credits, quota and region must be verified before approval. The public Sandbox allowance of two services is insufficient for this separate-service design. No resources or expenditure have been approved or created.

Possible alternatives for owner decision: available account credits/allowance; approved time-boxed paid deployment; or packaging the web processes into one service plus math and database, with additional integration/resource tests. Do not present bundling as a proven free solution or remove math to fit a quota.

GitHub source is now https://github.com/ro0TuX777/PolisHack; hackathon-dev and stable have been pushed. Northflank CLI authentication is verified. The dedicated polis-hackathon target is not available in the current authenticated scope (404); no project was created. Existing unrelated projects are excluded. Proposed region: australia-southeast, subject to approval.

Hosted gates remain: approve the dedicated project, region, resource inventory and spend; select a real OIDC issuer and confirm quotas; prepare exact build/network/secret/migration/health-check configuration; obtain resource and any spend approval; build the tested hackathon-demo candidate only after approval; obtain public deployment approval. Dev changes must not auto-replace a working demo. No local-host exposure workaround is permitted.

Use Northflank-managed HTTPS at the gateway; all other services private. Replace Compose DNS names and public build-time origins, use private TLS PostgreSQL and stable runtime signing keys, apply/check migrations as a controlled job, and maintain image digests plus previous validated config for rollback. Keep synthetic TEST and LIVE conversation IDs separate in the hosted database. Reconfigure the approved twelve seeds without votes on the hosted LIVE conversation; never migrate synthetic vote/participant records to it. Generate and independently decode a new LIVE QR only after the actual hosted URL is available.

Hosted rollback is BLOCKED until an approved deployment exists and compatible image/config rollback plus data persistence have been tested. No claim of deployment/redeployment/rollback success or production-grade security is made.
