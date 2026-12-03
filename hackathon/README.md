# PRD-01 — Parliamentary term consultation

Local qualification: CONDITIONAL PASS. Hosted deployment: BLOCKED. Source branch: `hackathon-dev`; upstream baseline `4aa5e435451951f3a06ddf0f64ab2fdf9feb5521` (Polis 2.51.2). No promotion to `hackathon-demo` and no upstream push.

## Open the consultation

- LIVE: http://localhost:18080/9tdmki2xse — exactly twelve approved seeds; zero votes at handover.
- TEST: http://localhost:18080/8ewrfr9j54 — synthetic responses only; use this for exploration/testing.
- Administrator sign-in: http://localhost:18080/signin . Click Sign In and use the local upstream fixture `admin@polis.test` with the predefined test password in the upstream README’s “Using Predefined Test Accounts” section. These predefined development credentials are local-only; never expose this stack or reuse them for hosted authentication.
- TEST report: http://localhost:18080/report/r4a2de7zvfbzecdhhmkna . Sign in as administrator first for CSV downloads.
- Local LIVE QR: [LIVE-LOCAL-ONLY-QR.png](evidence/LIVE-LOCAL-ONLY-QR.png). Verified by independent QR decoding. It points to localhost and **cannot be used by attendees on other devices**. A public QR requires the real approved Northflank URL.

The OIDC simulator uses the project-local CA. Automated Chrome tests accepted its certificate only in an isolated test context. Your ordinary browser may require trusting that CA. If you elect to install it, from the repository root run `CAROOT="$PWD/.local-certs" mkcert -install` and approve the macOS trust prompt, then restart the browser. This changes system certificate trust; it has not been run by the agent. Keep `rootCA-key.pem` private. Participant access over the local HTTP URL needs no login.

Do not cast test votes in LIVE. Use TEST for all synthetic activity. LIVE has one native administrative participant row because native seeds have an author; it has zero voting participants. Generic admin participant totals may include that author.

## What changed

Configuration supplies the exact legal-team title, question, introduction and seeds; enables the native PCA map, anonymous voting/writing and strict moderation; disables subscriptions and optional third-party auth. No seeds were assigned automatic votes.

Small source changes: correct anonymous self projection ID; add visible/accessibility You marker; remove third-party analytics; require moderator permission for CSVs and fetch them with OIDC in the report; expose the existing calculated Pass count; forward the existing report SERVICE_URL build argument into production JavaScript and preserve non-default ports; exclude runtime signing keys from the API image. No clustering, statement-routing or political-content changes.

Reports: [capability/requirements matrix](PRD01_TRACEABILITY.md), [acceptance results and screenshots](PRD01_ACCEPTANCE.md), [visualisation findings](PRD01_VISUALISATION.md), [privacy/reporting/backlog](PRD01_PRIVACY_REPORTING.md), [deployment and rollback](DEPLOYMENT.md).

## Reproduce on this configured checkout

From the repository root (`.hackathon/upstream` in the original workspace):

```sh
hackathon/local up -d --wait postgres
hackathon/local up -d server file-server client-participation-alpha nginx-proxy oidc-simulator math-python db-backup
python3 hackathon/configure_prd01.py
npm ci --prefix hackathon
# Inject POLIS_LOCAL_ADMIN_PASSWORD securely for administrator test scripts.
CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" node hackathon/qualify-browser.mjs
node hackathon/qualify-admin.mjs
python3 hackathon/qualify_api.py
python3 hackathon/snapshot.py
node hackathon/qr.mjs
hackathon/local stop
hackathon/local start
```

The configuration script casts no votes and verifies existing seed wording. `seed_test_activity.py` generates synthetic TEST activity once when its ignored state file is absent; browser/API qualification also adds TEST activity. Keep `scratch/hackathon` private and persistent between runs; it includes test participant tokens and is never committed. Do not delete the registry to reset a live deployment.

For another machine, first follow the upstream local setup: create a private `.env`, dedicated PostgreSQL project/password, RSA keys and project-local certificates; set API_DEV_HOSTNAME/EMBED_SERVICE_HOSTNAME to localhost:18080, API_SERVER_PORT=15000, PUBLIC_SERVICE_URL=http://localhost:18080/api/v3, AUTH_CERTS_PATH to that checkout's local CA directory, MATH_ENV=MATH_PYTHON_ENV=dev and math cap 2g. Do not copy populated secrets into Git. Build with `hackathon/local build postgres server file-server client-participation-alpha nginx-proxy oidc-simulator math-python`; fresh PostgreSQL applies migrations; existing databases require upstream `polis-migrate apply/check`. The supplied URLs/registry are specific to this local database; a fresh database receives its own IDs.

## Limits and pending decisions

Physical devices/Safari/Firefox, external-network access, hosted certificates, hosted persistence/redeployment/rollback and 50-concurrent-user performance remain unverified. This is pseudonymous, non-binding consultation; it does not verify voter eligibility or produce a representative electorate result. Advanced Delphi/LLM reporting is not enabled. Incremental expenditure is zero.

Northflank CLI authentication is verified for rootuxs-team. Source is published at https://github.com/ro0TuX777/PolisHack on hackathon-dev with the upstream stable reference. A dedicated polis-hackathon cloud project, region/resources/cost approval, real hosted OIDC and public deployment approval remain outstanding. Existing unrelated Northflank projects are excluded. A private local branch/commit does not provide corresponding source to future hosted users; arrange the appropriate source link before public operation.
