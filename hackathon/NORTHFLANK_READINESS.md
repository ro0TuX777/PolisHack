# Northflank readiness — 4 December 2026

## Current decision

Owner confirmed Sandbox/free and approved free-only provisioning, then explicitly approved US Central after Australia Southeast returned HTTP 409: `Region does not support free projects.` No paid fallback or plan upgrade is authorized. Public launch and promotion to hackathon-demo remain separately gated.

The US$84/month separate-service proposal is superseded by the compact two-service design. Target cash cost: US$0/month under Sandbox. Its public list-price equivalent is US$16.20/month compute plus about US$0.47/month for 4 GiB disk, before ancillary usage. That equivalent is not an approved charge. Stop on billing, quota or upgrade errors.

| Check | Result |
|---|---|
| Skill | Usable: /Users/vinsoncornejo/.codex/skills/northflank/SKILL.md |
| CLI | northflank/nf 0.17.0, installed and working |
| Authentication | Working, team rootuxs-team |
| Project | polis-hackathon, us-central, Default environment; created and read back |
| Database | polis-db PostgreSQL 17, nf-compute-20, 512 MiB/.2 CPU, one replica, 4 GiB disk; running; TLS enabled, external/VPC access disabled |
| Database minimum | 256 MiB/.1 CPU rejected: Invalid PostgreSQL addon CPU size: Received 0.1, must be >=0.2. Supported minimum accepted without billing/upgrade request |
| Application services | polis-web and polis-math created, nf-compute-20; both scaled to zero, CI/CD disabled, zero builds, no public ports |
| Git integration | Read-only repository-access check confirms publicRepo=true, accessible=true, reason=public for ro0TuX777/PolisHack on hackathon-dev; linked account is not needed for public clone |
| Auth0 Free | CLI 1.40.0 authenticated to dev-384d8r1a5dka61ng.us.auth0.com; dedicated SPA/API/login Action configured and read back; public auth inputs saved on paused polis-web; no paid features enabled |
| Public deployment | Not launched |
| enpea-demo | Explicitly deleted after owner confirmation; unrelated to Polis |

## Local qualification

Compact production API and static server share one container. Python math remains separate. Under 512 MiB/.2 CPU application caps and stricter 256 MiB/.1 CPU local PostgreSQL cap, 50 concurrent synthetic participants completed 600 votes without errors in 21.269 seconds (p95 3.001 s). Desktop/mobile Chrome native map, You marker, voting, admin login/report and authenticated CSV passed. Supervisor failure and database/web/math restart preserved TEST counts. Original LIVE remains exactly 12 seeds and zero votes.

The existing upstream math image is runtime-qualified. A root-context hosted Dockerfile adapter is prepared but its local rebuild ran out of Docker VM space and was cancelled. Do not claim it has built. No global image/cache/volume pruning was performed; only known cache records produced by this task were removed.

Repository: https://github.com/ro0TuX777/PolisHack, hackathon-dev. No hackathon-demo promotion. Configuration, evidence and Auth0 preparation are in hackathon/compact/.

## Remaining gates

Auth0 configuration is complete. Verify build eligibility, qualify hosted images, link private DB secrets/TLS CA, inject stable participant signing keys, apply/check migrations, and perform hosted acceptance, including actual Auth0 browser login/logout and callback/token checks. Keep all application ports private until public launch approval. Never deploy the development OIDC simulator.

Sources: https://northflank.com/pricing , https://api.northflank.com/v1/plans , https://auth0.com/pricing .

Read-back evidence: hackathon/compact/evidence/cloud-inventory.json. Both application services are paused, deployment.instances=0, disabledCI=true and disabledCD=true; no builds have run. The configured default build plan is not a free-build entitlement check. Do not trigger hosted builds until Sandbox build eligibility has been verified.

Auth0 evidence: hackathon/compact/evidence/auth0-configuration.json and auth0-login-preflight.json. Three synthetic server Action checks passed; a cookie-preserving HTTP PKCE request reaches the hosted login form. Chrome navigation timed out; real end-to-end browser sign-in is not yet qualified.
