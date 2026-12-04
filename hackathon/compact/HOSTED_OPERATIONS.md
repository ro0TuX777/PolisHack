# Hosted operations for the free-only Polis instance

Project: polis-hackathon; team: rootuxs-team; region: us-central; Default environment.
Runtime: one nf-compute-20 web service, one nf-compute-20 Python math service,
and one nf-compute-20 PostgreSQL 17 addon with one replica and 4 GiB disk.
The manual polis-migrate job uses nf-compute-20 only during controlled runs.
No plan upgrade, autoscaling or paid fallback is authorized.

## Database isolation and initialization

Northflank creates pg_stat_statements and pg_stat_kcache objects in the addon's
initial database. The native Polis runner correctly refused to adopt those as
an existing Polis installation. The original database and its monitoring
extensions were preserved. A dedicated logical database, polis_hackathon, was
created in the same addon using TEMPLATE template0, without dropping anything.
This consumes the same addon/storage allocation and adds no cloud resource.

The native Rust migration runner then completed apply/check: 43 ready catalog
checks. The managed application's regular login has public-schema usage,
SELECT/INSERT/UPDATE/DELETE on tables, and sequence access. The migration job
alone receives the addon administrator credentials. No administrator connection
is injected into the web or math service. No database reset was performed.

## Secret groups and credential rotation

- polis-database: automatically linked base addon connection and TLS settings,
  restricted to web/math runtime.
- polis-signing: stable, newly generated hosted RSA participant keys, restricted
  to web runtime. The hosted keys differ from local fixture keys. Never replace
  them during routine redeployment, or existing participant tokens stop working.
- polis-migration-database: automatically linked administrator connection and
  PG* inputs, restricted to the controlled migration job.
- polis-application-target: higher-priority encrypted DATABASE_URL selecting
  the dedicated polis_hackathon database, restricted to web/math.
- polis-migration-target: higher-priority encrypted administrator DATABASE_URL
  and PGDATABASE selecting polis_hackathon, restricted to the migration job.

The two target groups contain derived URLs because the addon's native URL
selects its initial monitoring database. If addon credentials rotate, refresh
these two encrypted DATABASE_URL values from the corresponding current addon
URI, replacing only the database path with /polis_hackathon. Do not print URLs
or place them in git, chat, shell history or process command arguments. Preserve
all other group variables/files and restrictions; back up current maps privately
before a change. The linked base groups alone cannot update these derived URLs.

Node startup and the native migration runner verify database TLS. Python uses
DATABASE_SSL_MODE=verify-full and the system CA bundle. No local simulator CA or
TLS-verification bypass is included in the hosted configuration. The upstream
Node application pools retain their native SSL configuration; startup was
separately tested with a strict verified-TLS connection.

## Source and rollout

The initial deployment candidate was commit 4a4472bb614b8e2ee3723004b3c7662c6d15c64b,
promoted to hackathon-demo after the owner's request to provide hosted sign-in
and move out of paused/private. Earlier private application builds used ancestor
427c20b84; the migration image uses 4a4472bb6. Both application services are
configured to build from hackathon-demo. CI/CD remain disabled; source pushes do
not automatically replace the deployed version. Select explicit successful build
IDs for controlled rollouts and verify the running application afterward.

The web service now runs commit 5242f052dd3a8744bd53be0af4ece88789e977b5,
build smooth-road-4194; math retains 4a4472bb6 / grey-bucket-6387. The web fix
resolves null preload responses even when they arrive before the bundle, and
unwraps cached math records at the client boundary. A second rendering fix
retains native group IDs on centroids and joins their labels by ID, so sparse
group IDs do not crash rendering. All 49 targeted tests pass. Previous web build tasty-mine-8576
is retained for rollback. The native participant engine and statement routing are unchanged. Optional
queue/narrative/Delphi services and external paid AI integrations are not enabled.
OPS_ENABLED=false. Hosted administrators use the dedicated Auth0 SPA/API/Action;
visitors do not need Auth0 registration to participate in a consultation.

## Operator checks

Before exposing the web port, check the native API/database endpoint and static
admin page, the migration ledger, TLS, and worker process health. Public HTTPS
belongs only on the web service's HTTP port 5000. Keep the database and math
worker private. The administrator route is /signin. The native API also requires JWKS_URI,
which must match the Auth0 issuer discovery document's jwks_uri. Verify native
signing-key resolution inside the container; a reachable login form alone does
not test backend token verification. Do not claim owner login,
moderation, exports or a live seeded consultation from an HTTP 200 alone.

The owner completed real Google/Auth0 sign-in after the JWKS correction. A native
owner account with an OIDC mapping owns both hosted consultations:
- LIVE: https://http--polis-web--yxmzvxbl74fy.code.run/7ufmwxfvfd
- TEST: https://http--polis-web--yxmzvxbl74fy.code.run/9bijaantr3

LIVE has the 12 exact approved seeds and no synthetic activity. TEST is visibly
labelled synthetic and contains load/browser qualification votes. Visitors need
no registration; strict moderation is enabled and open raw data is disabled.
`bootstrap-hosted.cjs` is an operator-only native-handler initializer; it selects
the sole actual OIDC owner, mints no user token, omits seed votes and emails, and
refuses existing activity before updating settings. Do not rerun it against the
now-used TEST consultation. `snapshot-hosted.cjs` performs read-only aggregate
checks. Never add synthetic votes to LIVE. Original local LIVE is separate.

The hosted browser harness reads participant tokens only from ignored private
scratch state and tests TEST only. Load tests also refuse to overwrite existing
private state. The HTTP/2 result isolates application concurrency: 50 logical
clients over one TLS connection, 600 votes, p95 2.419 s, no errors. Separate-
connection runs had DNS/timeouts; retain those failures and do not claim proven
cold connection fanout or sustained capacity. Real owner-browser moderation,
CSV download and logout are not exercised by the anonymous harness.

For rollback, retain the known-good build IDs in deployment evidence, select
those images without resetting the database, and verify the native migration
compatibility gate and runtime health. Do not replay initial SQL, reverse
migrations, change signing keys, or delete storage as a shortcut.


## Participant access and current qualification

Share the LIVE participant link above or evidence/LIVE-QR.png. The QR was decoded
and checked against the actual public URL. Owner management is /m/7ufmwxfvfd;
sign in with the same Google/Auth0 account used to create the native owner.
The native map requires sufficient participation; LIVE intentionally starts with
no votes, so its map will populate as people respond. TEST demonstrates the map
using explicitly synthetic data.

Hosted desktop/mobile Chrome tests pass with the deployed files and verified
HTTPS: Agree/Disagree/Pass without registration, a visible You marker whose
position changes after votes, native TEST aggregate reporting, 403 responses for
anonymous/nonowner raw CSV requests, no runtime errors and no analytics requests.
See evidence/hosted-browser-results.json and the desktop/mobile screenshots.
Mobile is Chrome emulation, not a physical device. Source changes do not alter
clustering or approved content. For a large launch, investigate the retained
separate-connection load failures rather than inferring capacity from HTTP/2's
successful 50-client run.
