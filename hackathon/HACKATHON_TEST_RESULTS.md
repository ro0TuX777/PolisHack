> Current hosted status — 4 December 2026: real owner Google/Auth0 login is confirmed. Public LIVE is https://http--polis-web--yxmzvxbl74fy.code.run/7ufmwxfvfd with 12 exact approved seeds and no synthetic votes. Hosted TEST desktop/mobile Chrome voting, moving You marker, report rendering, CSV access denial and analytics checks pass. Free-only Sandbox inventory is unchanged. Broader connection-fanout/sustained capacity, physical devices and direct hosted owner-browser moderation/export/logout remain unqualified. See NORTHFLANK_READINESS.md and compact/HOSTED_OPERATIONS.md for current evidence. The checkpoint record below is historical.

# Historical baseline qualification and PRD-01 update

4 December 2026. Synthetic engineering data only. Incomplete qualification.

## Infrastructure

| Check | Result | Evidence |
|---|---|---|
| Docker / Compose available | PASS | Engine 29.9.3, Compose 2.32.4, aarch64 |
| Stable baseline identity | PASS | 4aa5e435451951f3a06ddf0f64ab2fdf9feb5521, VERSION 2.51.2 |
| Existing archive branch/commit | BLOCKED | No Git metadata |
| Compose merge validity | PASS | Upstream files plus isolation overlay validated |
| PostgreSQL native build and health | PASS | Fresh isolated project; healthy |
| Migration history/checksums | PASS | `polis-migrate check`: 43 ready |
| JWT keys and local certificates generated | PASS | Private files kept outside tracked source |
| Browser certificate trust | BLOCKED | Project CA not installed in system/browser trust store |
| Complete app/math startup | PASS | Gateway, API, static clients, alpha client, OIDC, PostgreSQL, backup service and math poller running |

## CP03 required workflow

| # | Test | Result |
|---|---|---|
| 1 | Administrator authenticates | PASS — OIDC token and authenticated users API |
| 2 | Administrator creates consultation | PASS — synthetic consultation 6jzvaaz3id |
| 3 | Administrator seeds statements | PASS — 12 seeds |
| 4 | Participant accesses consultation | PASS for participationInit API and HTTP pages; browser interaction BLOCKED |
| 5 | Agree / Disagree / Pass voting | PASS — 12 anonymous participants, 144 votes, all three wire values |
| 6 | Participant submits statement | PASS — 13 statements total |
| 7 | Administrator moderation | PASS — PUT comments accepted with owner OIDC token |
| 8 | Responses persist in PostgreSQL | PASS — SQL counts: 1 consultation, 13 comments, 144 votes |
| 9 | Math processing succeeds | PASS — worker writes dev namespace; API returns 12 participants, 2 groups |
| 10 | Results and opinion visualisations available | PASS for populated PCA API; rendered visualisation BLOCKED |
| 11 | Restart preserves consultation data | PASS — PostgreSQL restart and API container recreation preserve counts and HTTP/PCA responses |

Browser UI sign-in, rendered opinion visualisation and mobile/desktop interaction require browser verification. Node REPL/browser control tool was not exposed in this session after discovery; no browser testing claimed. API qualification can establish a partial backend result only. Hosted tests and 50-concurrent-participant performance have not run.

## Additional evidence and limitations

- API `/api/v3/testConnection` and `/api/v3/testDatabase` returned 200, including after restart.
- `/home`, `/6jzvaaz3id` and `/alpha/6jzvaaz3id` returned HTTP 200 with HTML. Alpha root `/alpha/` returns 404 because no conversation is selected; consultation-specific alpha route succeeds. HTTP responses do not prove browser rendering.
- Math result: 12 participants, 2 opinion groups; PostgreSQL `math_main` has one row in `dev`. Math worker cap is 2 GiB and 1 CPU. This synthetic pattern was deliberately clustered and makes no statistical representation claim.
- Initial math probe failed because the test harness did not decode the endpoint's gzip payload. Corrected decoding and reran the math probe against the same consultation; it passed. No application fix was needed.
- Image check confirms `/app/keys/jwt-private.pem` is absent from the rebuilt API image. Runtime signing keys remain mounted.
- Published ports inspected: only 127.0.0.1:18080, 127.0.0.1:18443 and 127.0.0.1:3000. Database, API debugger and internal services have no host-published ports.
- Advanced Delphi, DynamoDB, object storage and paid AI services were not running during these checks. Their omission is validated only for the tested core workflow.
- Machine-readable API results: `.hackathon/logs/api-qualification.json`; reproduction scripts: `.hackathon/qualify-local.py` (creates new synthetic data) and `.hackathon/check-math.py` (reads existing fixture).

- Administrator authentication was rechecked after the API image rebuild/container recreation and passed. All requested application image builds completed.

## Current PRD-01 results (supersede earlier browser blocks)

Desktop Chrome and mobile touch emulation now tested using an independent local headless Chrome fallback; in-app browser tool remains unavailable. The active blue ring is labelled You, real-vote movement is 98.96 pixels, refresh preserves identity, LIVE shows insufficient data and holds exactly twelve approved seeds/zero votes. TEST grouping, moderation and statistics passed. Native admin browser login/report/CSV download passed. Twenty-eight CSV role/file permission checks passed. PostgreSQL/API/math restart preserved all aggregate counts; migrations remain 43 ready.

Physical-device/Safari/Firefox, cloud HTTPS/persistence/redeployment/rollback and 50-user concurrency remain unverified. See `.hackathon/upstream/hackathon/PRD01_ACCEPTANCE.md` and evidence JSON/PNGs for per-criterion status. Local CA acceptance was limited to the isolated test browser.
