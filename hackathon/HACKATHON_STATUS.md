> Current hosted status, 4 December 2026: public administrator sign-in is active at https://http--polis-web--yxmzvxbl74fy.code.run/signin . Web and math are running from hackathon-demo, native schema checks report 43 ready, and the browser Sign In button reaches Auth0. Real owner login and hosted LIVE/TEST consultation acceptance remain pending. See NORTHFLANK_READINESS.md for current evidence. The checkpoint record below predates activation.

> Update, 4 December 2026: the earlier paid inventory is superseded by the owner-approved free-only compact design. US Central project and private 512 MiB PostgreSQL/4 GiB disk are created; two private application service configurations are created and paused, with Auth0 configured; hosted builds and end-to-end acceptance remain pending. Australia is not free-eligible. See NORTHFLANK_READINESS.md and hackathon/compact/ for current evidence and gates. Public launch is not approved.

# Polis Hackathon status

Updated 4 December 2026 (Pacific/Auckland).

| Checkpoint | Status | Evidence / remaining work |
|---|---|---|
| CP01 discovery | CONDITIONAL PASS | Stable 2.51.2 pinned in separate checkout; original archive provenance unknown. Architecture assessed. |
| CP02 local deployment | CONDITIONAL PASS | Local stack running at http://localhost:18080; 43 migrations ready; API/OIDC/worker checks pass. Browser CA trust remains open. |
| CP03 local qualification | CONDITIONAL PASS | PRD-01 desktop Chrome/mobile emulation, own-marker movement, moderation, reporting, authenticated export and persistence pass. Physical-device and hosted checks remain open. |
| CP04 Northflank design | BLOCKED | Preliminary inventory and estimate documented; account access, quotas, region, real OIDC and resource approval outstanding. |
| CP05–CP08 | BLOCKED | Await baseline qualification and cloud gates. |

Artifacts: HACKATHON_ARCHITECTURE.md, HACKATHON_DEPLOYMENT.md, HACKATHON_TEST_RESULTS.md, HACKATHON_DECISIONS.md. Operational wrapper: `.hackathon/polis-local`; build logs under `.hackathon/logs`; isolated pinned source/config/keys under `.hackathon/upstream`.

Files created: these five reports, isolated upstream checkout, local-only `.env`, JWT keys, `.local-certs`, `docker-compose.hackathon.yml`, wrapper, synthetic API qualification script and logs. Only tracked upstream change: server/Dockerfile.dockerignore excludes runtime signing keys. No core application edits or upstream pushes. mkcert installed using Homebrew; Homebrew automatically updated its package metadata and cleaned old cached/obsolete versions during installation.

Incremental expenditure: zero. No cloud resources created. Do not treat running containers as qualification. No confidential or production data is authorized.

Outstanding owner decisions: authenticated Northflank access and allowance; chosen region/data residency; real hosted OIDC identity provider; approval of the final resource inventory and any expenditure; public deployment approval. Local system/browser CA trust and physical-device testing remain open; isolated automated browser tests passed. Local-only admin fixture: admin@polis.test; its password is in the upstream README. This is not a hosted credential.

## PRD-01 update

LIVE consultation http://localhost:18080/9tdmki2xse contains the twelve exact approved seeds and zero votes. TEST http://localhost:18080/8ewrfr9j54 contains synthetic qualification only. The native seed author accounts for LIVE’s one administrative participant row; there are zero LIVE voters.

Active source branch: hackathon-dev. Changes are documented and locally validated; no hackathon-demo promotion. Source and detailed reports live in `.hackathon/upstream/hackathon/`. See PRD01_STATUS.md for the current handover, screenshots and acceptance matrix. Root checkpoint reports retain the original baseline record.

Tracked changes now include the active You marker/projection correction, CSV permission/download/Pass-count fixes, analytics removal and report-origin configuration. Test scripts keep credentials/tokens in environment or ignored scratch state. A real hosted OIDC provider and GitHub target still need selecting; the active GITHUB_TOKEN is invalid, while local GitHub keyring sessions exist. No repository/account choice was inferred.

## Confirmed source and cloud setup

Validated feature commit ed785521cbd78737e0819678ce8aa60cbafe5486 is pushed to https://github.com/ro0TuX777/PolisHack/tree/hackathon-dev ; stable is also pushed. Northflank skill and CLI 0.17.0 are installed and authentication confirms rootuxs-team. enpea-demo is unrelated and excluded. Dedicated polis-hackathon lookup returned 404 in current scope; no project or cloud resources were created. Dedicated project/region/resource/cost, real hosted OIDC, demo promotion and public deployment approvals remain. See NORTHFLANK_READINESS.md.
