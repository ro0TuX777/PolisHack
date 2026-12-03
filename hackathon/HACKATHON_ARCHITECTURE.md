# CP01 — Architecture assessment

Status: CONDITIONAL PASS. Assessed 4 December 2026 (Pacific/Auckland).

## Provenance

The supplied `polis-edge` folder is a source archive without `.git`; its branch and commit cannot be established. Its VERSION is 2.51.2, and VERSION_STABLE_COMMIT is a release identity input, not proof of archive provenance.

A separate upstream checkout is at `.hackathon/upstream`, branch `stable`, commit `4aa5e435451951f3a06ddf0f64ab2fdf9feb5521`, VERSION 2.51.2. Upstream `edge` currently points to `0cbb57185af884b4076b77120e47abe05ff184fa`. Both have tree `fa1824bdae3313d075265b7ad853e4c58e63f8fb`. These are currently identical source trees; stable remains the production reference and edge the development branch. See upstream `docs/branch-workflow.md`.

## Minimum candidate topology

Browser → nginx-proxy → Node/TypeScript API, static file-server, Astro/React participation-alpha → PostgreSQL 17. Python math-python polls PostgreSQL and writes PCA, clustering and representativeness results back to PostgreSQL.

- `client-admin`: consultation creation, configuration and moderation.
- `client-participation`: established participant interface; `client-participation-alpha`: Astro/React participant app. Both exist upstream.
- `client-report`: reports and opinion visualisations. `file-server/Dockerfile` builds static clients, including a topic-map embed.
- `server`: API, conversations, voting, participants and authentication. Node 22 image; static/alpha builds use Node 24.
- `math-python`: current math engine, reusing the Delphi Python image. Clojure `math/` is retired. API `MATH_ENV` must equal the poller's effective `MATH_ENV`, selected by `MATH_PYTHON_ENV` in Compose. Local values are both `dev`.
- `postgres`: persistent primary database. `server/Dockerfile-db` builds Rust `polis-migrate` and applies SQL migrations on fresh initialization. Existing databases require explicit `polis-migrate apply` and `check`; API startup verifies migration history and checksums. No reset is needed.
- Local authentication: HTTPS OIDC simulator and RSA participant signing keys. Hosted authentication requires a real OIDC issuer, audience, client, JWKS, allowed callbacks/origins and stable signing keys. Anonymous participant tokens are supported separately.

Optional or deferred: Delphi narrative/topic processing, external LLMs, DynamoDB, S3/MinIO, Ollama, SES email, AWS CDK deployment, Rust coordinator and experimental Rust API/queue workers. Their omission from the core workflow remains subject to CP03 validation; advanced Delphi reporting is excluded from the baseline proposal. No paid API keys are configured.

## Configuration and operations

Primary files: `example.env`, `docker-compose.yml`, `docker-compose.dev.yml`, `docker-compose.self-hosted.yml`, `Makefile`, component Dockerfiles, `docs/configuration.md`, `docs/configuration-env-reference.md`, `docs/migrations.md` and `docs/self-hosting-upgrades.md`.

Key inputs: DATABASE_URL, DATABASE_SSL, POSTGRES_*, AUTH_*, JWKS_URI, JWT_PRIVATE_KEY_PATH/JWT_PUBLIC_KEY_PATH, POLIS_JWT_*, MATH_ENV, MATH_PYTHON_ENV, MATH_POLLER_ALLOW_HOSTNAME_IDENTITY, DELPHI_POLLER_CONTAINER_MEMORY, PUBLIC_SERVICE_URL, API_DEV_HOSTNAME, EMBED_SERVICE_HOSTNAME and static service host/port settings. Build-time frontend values must match the eventual public origin. Keep populated env files and keys out of Git.

External build downloads include Docker registries, npm, crates.io, Python packages, the pinned RDS CA bundle and a pinned embedding model (~627 MB) included in the Delphi image even for math-only use. Runtime AWS/LLM services are not proposed for core participation.

Root LICENSE and server license declare AGPL-3.0. Preserve component notices and include the corresponding-source access required by applicable licenses when hosting modified software. Review exact component notices before distribution; this is an engineering compliance task, not a legal opinion.

## Host and blockers

macOS arm64; Docker Engine 29.9.3 aarch64; Compose 2.32.4 supports upstream !reset and local !override. PostgreSQL and migration runner built natively on ARM64. Other services require build/runtime verification. Docker has about 7.65 GiB memory shared with existing workloads; math is capped at 2 GiB and builds are serialized. Upstream default math cap is 16 GiB and is inappropriate for this host.

Local CA is generated inside the checkout and trusted by Node via a mounted bundle, but is not installed in the macOS/browser trust store. No host trust changes were made. Northflank authenticated quota and region checks are outstanding. No expenditure.

## PRD-01 configuration-first outcome

Legacy participation is selected for its native participant projection. The active vis2 needed a visible You label and anonymous self-bucket ID correction; the older hidden D3 label was not the active UI. Math algorithms/routing are unchanged. Hosted alpha is optional once its gateway references are adapted, reducing the candidate to four application services plus PostgreSQL and a migration job. See hackathon/PRD01_VISUALISATION.md and DEPLOYMENT.md in the pinned checkout.
