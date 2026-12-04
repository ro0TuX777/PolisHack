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
| Source | hackathon-demo at 5242f052dd3a8744bd53be0af4ece88789e977b5; web uses the preload/group-label fixes, math retains 4a4472bb6; CI/CD disabled |
| Web build | smooth-road-4194, SUCCESS; rollout COMPLETED |
| Math build | grey-bucket-6387, SUCCESS; rollout COMPLETED |
| Application health | Public /signin and /api/v3/testDatabase return HTTP 200 over verified HTTPS; active containers have zero restarts |
| Auth0 | Dedicated SPA/API/deployed claims Action configured; public browser click reaches the tenant's username login form |
| Human owner login | Confirmed: owner completed Google/Auth0 sign-in; native owner account and OIDC mapping exist |
| Hosted LIVE consultation | https://http--polis-web--yxmzvxbl74fy.code.run/7ufmwxfvfd — 12 exact approved seeds, zero synthetic votes |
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

The owner completed real sign-in after the JWKS correction; the native owner
account and OIDC mapping are confirmed. Hosted LIVE and clearly labelled TEST
consultations were created through native handlers under that owner. LIVE has
12 exact approved seeds and zero votes. Visitors can vote without registering;
new statements require moderation, and raw exports remain access-controlled.

Hosted qualification completed 50 logical participants/600 votes over one
verified HTTP/2 connection in 15.523 seconds (vote p95 2.419 seconds), producing
two native opinion groups. Earlier independent-connection and HTTP/1.1 runs had
DNS/timeouts and are retained as failures. Cold connection fanout, sustained
capacity and physical mobile devices remain unqualified. Hosted owner-browser
moderation/export and logout still require direct human verification; local
administrator/report/export checks passed. Hosted TEST desktop/mobile Chrome checks pass: anonymous Agree/Disagree/Pass,
visible and moving You marker, native aggregate report, denied anonymous/nonowner
CSV access, no browser runtime errors and no participant analytics requests.
The web includes the tested preload and sparse-group-label compatibility fixes.
All 49 targeted unit/component tests pass.

Evidence: hackathon/compact/evidence/cloud-inventory.json, hosted-consultations.json,
hosted-acceptance-snapshot.json, hosted-browser-results.json, hosted-rendering-fixes.json,
hosted-load-*-results.json, hosted-qr-verification.json and hosted screenshots.
Earlier failed load/browser runs are retained. Public LIVE QR: compact/evidence/LIVE-QR.png.

Sources: https://northflank.com/pricing , https://api.northflank.com/v1/plans ,
https://auth0.com/pricing .

## Login-loop correction

The first real owner sign-in exposed a missing API JWKS_URI. Google/Auth0
credentials succeeded, but backend signing-key resolution failed and the
frontend retried sign-in after 401 responses. JWKS_URI is now configured, the
web rollout completed, and native jwks-rsa key resolution passed inside the
hosted service. Credentials were not changed and token verification was not
relaxed. The owner retried successfully; native account creation and the OIDC mapping are confirmed.
Evidence: hackathon/compact/evidence/jwks-runtime-fix.json.
