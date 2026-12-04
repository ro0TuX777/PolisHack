> Current hosted status — 4 December 2026: real owner Google/Auth0 login is confirmed. Public LIVE is https://http--polis-web--yxmzvxbl74fy.code.run/7ufmwxfvfd with 12 exact approved seeds and no synthetic votes. Hosted TEST desktop/mobile Chrome voting, moving You marker, report rendering, CSV access denial and analytics checks pass. Free-only Sandbox inventory is unchanged. Broader connection-fanout/sustained capacity, physical devices and direct hosted owner-browser moderation/export/logout remain unqualified. See NORTHFLANK_READINESS.md and compact/HOSTED_OPERATIONS.md for current evidence. The checkpoint record below is historical.

# PRD-01 acceptance — 4 December 2026

Overall: CONDITIONAL PASS for the local demonstration. Hosted acceptance is BLOCKED. Evidence is recorded from the actual local stack; no fabricated positions or synthetic activity in LIVE.

| Criterion | Result | Evidence / limit |
|---|---|---|
| AC01 title, policy question and introduction | PASS | LIVE browser content matches approved text; policy question precedes introduction in native description |
| AC02 twelve approved seeds | PASS | Exact wording verified through API; seeds preapproved and offered by native routing |
| AC03 Agree, Disagree and Pass | PASS | TEST API and browser votes recorded; PostgreSQL contains all three values |
| AC04 mobile and desktop | CONDITIONAL PASS | Desktop Chrome and 390×844 touch/mobile Chrome emulation pass, no horizontal overflow. Physical devices, Safari and Firefox not tested |
| AC05 no unnecessary personal data | PASS | Anonymous participation; no names, email, password or official ID required; subscriptions disabled |
| AC06 opinion visualisation enabled | PASS | vis_type=1; populated native map renders in TEST; empty LIVE shows insufficient-data message |
| AC07 identifiable self position | PASS | Blue ring, visible You label, accessible SVG name; no red-dot claim |
| AC08 position updates | PASS | Recorded votes changed native self projection by 98.96 pixels; math_tick advanced 16→18; before/after screenshots |
| AC09 real grouping | PASS | TEST actual votes processed by Python engine; 28 participants in 2 groups at captured qualification |
| AC10 statement statistics | PASS | Native report/moderation statistics; owner CSV exposes agrees, disagrees and passes; 28 export permission checks passed |
| AC11 groups and consensus | PASS | Native report rendered; API provides group-votes, repness, consensus and group-aware-consensus |
| AC12 isolated TEST/LIVE | PASS | Dedicated IDs; final LIVE SQL count: 12 seeds, 0 votes, 0 voting participants |
| AC13 persistence/redeployment | CONDITIONAL PASS | PostgreSQL/API/math restart preserved all counts and restored API; cloud redeployment not yet possible |
| AC14 public Northflank HTTPS | BLOCKED | Missing authenticated account/quota check, resource approval and public deployment approval |
| AC15 LIVE QR | CONDITIONAL PASS | Local-only QR generated and independently decoded to LIVE URL; public QR awaits actual hosted HTTPS URL |
| AC16 deployment/rollback | CONDITIONAL PASS | Isolated local startup/restart preserved, source versioned on hackathon-dev; hosted rollout/rollback unverified and no hackathon-demo promotion |
| AC17 honest presentation | PASS | TEST title/data labelled synthetic; LIVE contains no synthetic votes; approved non-binding notice preserved; no voter verification or electorate representation claims |

## Recorded data

Final aggregate snapshot: TEST 8ewrfr9j54 has 12 approved seeds plus 2 clearly labelled moderation-test statements, 337 recorded votes and 32 voting participants. LIVE 9tdmki2xse has exactly 12 approved seeds and no votes. Native seed creation creates an administrative author participant row in each conversation; LIVE therefore has one native participant row but **zero voters**. No TEST participant or vote records were copied into LIVE. The math worker may write an empty LIVE math row; the UI correctly withholds the map.

Backend API results: [api-results.json](evidence/api-results.json). Browser checks: [browser-results.json](evidence/browser-results.json). CSV access checks: [export-permissions.json](evidence/export-permissions.json). Restart: [restart-result.json](evidence/restart-result.json), [before](evidence/before-restart.json), [after](evidence/after-restart.json). Admin browser sign-in/report/download: [admin-browser-results.json](evidence/admin-browser-results.json).

## Screenshots

- [LIVE introduction and voting](evidence/live-desktop.png)
- [LIVE insufficient-data state](evidence/live-insufficient-data.png)
- [TEST opinion map before additional votes](evidence/test-opinion-before.png)
- [TEST opinion map after additional votes](evidence/test-opinion-after.png)
- [TEST mobile voting](evidence/test-mobile-voting.png)
- [TEST mobile opinion map](evidence/test-mobile-opinion.png)
- [TEST administrator report](evidence/test-admin-report.png)
- [TEST authenticated export](evidence/test-admin-export.png)
- [LIVE local-only QR](evidence/LIVE-LOCAL-ONLY-QR.png), [decoded verification](evidence/qr-verification.json)

TEST screenshots intentionally show synthetic patterns, not real hackathon results. The mobile map screenshot uses an existing TEST participant's recorded votes; browser voting was verified separately. Local OIDC browser tests accepted the project development certificate in the isolated test browser; system/browser trust was not changed.

Test harness issues were corrected before recording final passes: SVG nodes require textContent rather than innerText; movement must exceed 1 pixel and wait for native polling/animation, rather than compare floating point strings. Final marker movement is approximately 99 pixels. No application data was altered to force that result.
