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

The deployment candidate is commit 4a4472bb614b8e2ee3723004b3c7662c6d15c64b,
promoted to hackathon-demo after the owner's request to provide hosted sign-in
and move out of paused/private. Earlier private application builds used ancestor
427c20b84; the migration image uses 4a4472bb6. Both application services are
configured to build from hackathon-demo. CI/CD remain disabled; source pushes do
not automatically replace the deployed version. Select explicit successful build
IDs for controlled rollouts and verify the running application afterward.

The native participant engine and statement routing are unchanged. Optional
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

The hosted database was empty of conversations/votes after initialization.
After the real owner signs in, prepare the approved 12-statement LIVE
consultation and a separately labelled synthetic TEST conversation. Never add
synthetic votes to LIVE. Original local LIVE remains separate and unchanged.

For rollback, retain the known-good build IDs in deployment evidence, select
those images without resetting the database, and verify the native migration
compatibility gate and runtime health. Do not replay initial SQL, reverse
migrations, change signing keys, or delete storage as a shortcut.
