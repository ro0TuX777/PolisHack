> Current hosted status — 4 December 2026: real owner Google/Auth0 login is confirmed. Public LIVE is https://http--polis-web--yxmzvxbl74fy.code.run/7ufmwxfvfd with 12 exact approved seeds and no synthetic votes. Hosted TEST desktop/mobile Chrome voting, moving You marker, report rendering, CSV access denial and analytics checks pass. Free-only Sandbox inventory is unchanged. Broader connection-fanout/sustained capacity, physical devices and direct hosted owner-browser moderation/export/logout remain unqualified. See NORTHFLANK_READINESS.md and compact/HOSTED_OPERATIONS.md for current evidence. The checkpoint record below is historical.

# Decisions — 4 December 2026

1. Preserve the original source archive. Use a separate pinned upstream stable checkout under `.hackathon/upstream`; no upstream push or hackathon remote created.
2. Use upstream Docker infrastructure and a final local isolation overlay. Dedicated project `polis-hackathon-local`; database and API ports stay private, gateway and OIDC bind to loopback. No existing database is reset.
3. Core demonstration uses Python math, matching read/write namespaces. Advanced Delphi/LLM integrations are deferred pending explicit requirements; core workflow still needs validation without these services.
4. Limit math to 2 GiB/1 CPU and serialize builds on the shared 8 GiB Docker host. These are development limits, not proven 50-participant capacity.
5. Generate dedicated project CA and JWT keys without printing secrets or committing them. Browser root trust has not been changed.
6. Northflank five-service candidate is a design only and exceeds the published free service count. Account access, exact allowance, real OIDC configuration, resource inventory approval and public deployment approval are outstanding owner decisions under directive sections 4 and 8.
7. No speculative legal functionality, product redesign, cloud resources, external AI calls or paid integrations. Incremental expenditure: zero.

8. Inspection found upstream server Docker ignore rules did not exclude participant signing keys. Added `server/keys/` to `server/Dockerfile.dockerignore` and rebuilt the local API image; runtime keys remain mounted. Local images are not published. This is deployment hardening only, with no core application changes.

9. PRD-01 authorizes the parliamentary-term consultation. Preserve exact legal-team wording and native statement routing. Dedicated TEST/LIVE conversations prevent synthetic-vote contamination.
10. Select legacy vis2, fix the missing anonymous self projection ID and add a You label. No math/clustering rewrite.
11. Restrict all report CSV downloads to authenticated moderators/owners, retain aggregate report access, disable unconditional analytics and expose already-calculated Pass totals.
12. Use separate headless Chrome because in-app browser control is unavailable. Document mobile emulation and local certificate acceptance limits.
13. Keep source changes on hackathon-dev, preserve approval gates for promotion/public deployment/spend, and provide a local-only verified QR while hosting is blocked. Future offline identity verification is backlog only.
