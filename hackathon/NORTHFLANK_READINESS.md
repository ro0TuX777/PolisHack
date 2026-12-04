# Northflank readiness — 4 December 2026

## Current result

Public administrator sign-in is active:
https://http--polis-web--yxmzvxbl74fy.code.run/signin

The owner's request to provide hosted login and move out of paused/private was
treated as authorization to promote the tested candidate and activate web HTTPS,
within the existing free-only inventory. No paid fallback or plan upgrade was
performed. Both application services are running; database and math are private.

| Check | Result |
|---|---|
| Skill / CLI | Usable Northflank skill; northflank/nf 0.17.0 authenticated to rootuxs-team |
| Project | polis-hackathon, US Central, Default environment |
| polis-web | nf-compute-20, 512 MiB/.2 CPU, one running instance, public HTTPS on port 5000 |
| polis-math | nf-compute-20, 512 MiB/.2 CPU, one running private instance |
| polis-db | PostgreSQL 17, nf-compute-20, 512 MiB/.2 CPU, one replica, 4 GiB disk; TLS, no external/VPC exposure |
| Schema | Dedicated logical polis_hackathon DB; native runner reports 43 ready checks; regular app login granted table/sequence access |
| Migration job | polis-migrate, manual-only, nf-compute-20; finished successfully, no cron or ongoing job run |
| Secrets | Restricted runtime groups, distinct hosted participant keys, administrator DB credentials restricted to migration job |
| Source | hackathon-demo at 4a4472bb614b8e2ee3723004b3c7662c6d15c64b; CI/CD disabled for controlled rollouts |
| Web build | tasty-mine-8576, SUCCESS; rollout COMPLETED |
| Math build | grey-bucket-6387, SUCCESS; rollout COMPLETED |
| Application health | Public /signin and /api/v3/testDatabase return HTTP 200 over verified HTTPS; active containers have zero restarts |
| Auth0 | Dedicated SPA/API/deployed claims Action configured; public browser click reaches the tenant's username login form |
| Human owner login | Pending: real credentials, callback/token exchange and native account/permissions not yet verified |
| Hosted LIVE consultation | Pending real owner sign-in; no shareable voting URL claimed yet |
| enpea-demo | Previously deleted with explicit owner approval; unrelated to Polis |

## Cost and placement

The owner confirmed Sandbox/free. Target cash cost remains US$0/month under that
plan. Three nf-compute-20 runtimes have a public list-price equivalent of
US$16.20/month plus approximately US$0.47/month disk, before ancillary usage.
That equivalent is not an approved charge. No billing or upgrade request was
accepted. Retain the free plan, one instance per service, no autoscaling, and stop
if a future operation requires paid usage or an upgrade. This supersedes the
older US$84/month separate-service proposal.

Australia Southeast rejected free project creation. The owner explicitly approved
US Central instead; consultation data is hosted in the United States. The original
256 MiB database plan was rejected by PostgreSQL's .2 CPU minimum; the accepted
minimum is 512 MiB.

## Database recovery and retained state

Northflank's initial DB includes monitoring extensions in public. The native
migration guard correctly refused to adopt them as Polis. They were preserved.
A clean logical database was created inside the same addon, using TEMPLATE
template0, and migrated with the native Rust runner; no reset/deletion occurred.

The two target secret groups contain encrypted URLs selecting the logical DB.
Refresh their DATABASE_URL values after addon credential rotation; linked base
credentials alone cannot rewrite the derived database path. See
hackathon/compact/HOSTED_OPERATIONS.md for scope, rotation and rollback.

## Validation and remaining work

Local compact qualification passed 50 concurrent synthetic participants/600 votes,
desktop/mobile map and voting, administrator/report/export permission checks,
process-failure supervision and persistence. Hosted image builds, schema checks,
verified DB TLS, public HTTP health and sign-in-to-Auth0 browser redirect passed.
The earlier local math rebuild disk failure is resolved by successful hosted
builds of the root-context adapter. No unrelated local volumes were pruned.

Do not claim full hosted acceptance from a login form. The owner must complete
real sign-in; then verify callback/logout and native account creation, prepare
the approved 12-statement LIVE consultation with zero synthetic votes, and run
separate TEST voting/map/moderation/export checks. Actual cloud concurrency and
physical mobile-device compatibility are not yet qualified.

Evidence: hackathon/compact/evidence/cloud-inventory.json,
hosted-login-browser.json, hosted-signin.png and auth0-configuration.json.

Sources: https://northflank.com/pricing , https://api.northflank.com/v1/plans ,
https://auth0.com/pricing .

## Login-loop correction

The first real owner sign-in exposed a missing API JWKS_URI. Google/Auth0
credentials succeeded, but backend signing-key resolution failed and the
frontend retried sign-in after 401 responses. JWKS_URI is now configured, the
web rollout completed, and native jwks-rsa key resolution passed inside the
hosted service. Credentials were not changed and token verification was not
relaxed. Owner retry is needed to verify the real callback/account flow.
Evidence: hackathon/compact/evidence/jwks-runtime-fix.json.
