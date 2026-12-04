> Current hosted status — 4 December 2026: real owner Google/Auth0 login is confirmed. Public LIVE is https://http--polis-web--yxmzvxbl74fy.code.run/7ufmwxfvfd with 12 exact approved seeds and no synthetic votes. Hosted TEST desktop/mobile Chrome voting, moving You marker, report rendering, CSV access denial and analytics checks pass. Free-only Sandbox inventory is unchanged. Broader connection-fanout/sustained capacity, physical devices and direct hosted owner-browser moderation/export/logout remain unqualified. See NORTHFLANK_READINESS.md and compact/HOSTED_OPERATIONS.md for current evidence. The checkpoint record below is historical.

# Lowest-cost Polis deployment candidate

Target: **US$0/month on the owner's confirmed Northflank Sandbox plan**, subject to the platform accepting the exact free-plan configuration. No upgrade, paid resource creation or paid fallback is authorized. This supersedes the earlier US$84/month separate-service proposal.

## Runtime inventory

| Resource | Plan/limit | Purpose |
|---|---|---|
| One combined web service | nf-compute-20: 0.2 vCPU / 512 MiB | Native production API plus native static clients; direct managed HTTPS ingress |
| One math service | nf-compute-20: 0.2 vCPU / 512 MiB | Upstream Python math poller, one worker, BLAS threads limited to one |
| PostgreSQL 17 addon | nf-compute-20: 0.2 vCPU / 512 MiB; 4 GiB persistent disk | Dedicated consultation data |
| One migration job | Run only when applying/checking schema | No continuously running migration process |

This fits the published Sandbox count of two services, two jobs and one addon. The public list-price equivalent is US$16.20/month compute plus about US$0.47/month for 4 GiB disk, before build/backup/network charges. **That equivalent is not a charge approval or a promise that an arbitrary paid account is free.** The owner confirmed Sandbox/free. Retain that plan, verify eligibility when preparing resources, and stop if Northflank asks for paid usage or an upgrade. Do not silently spend against a US$20 credit assumption.

Project: dedicated `polis-hackathon`, team `rootuxs-team`, approved `us-central`, Default environment. Australia Southeast creation was rejected: `Region does not support free projects.` The owner explicitly approved US Central instead. `enpea-demo` was deleted with explicit approval and is not a target. The project and private TLS-enabled `polis-db` are running. Both application services are running with CI/CD disabled; only polis-web exposes managed HTTPS. Public repository access is verified. See [cloud-inventory.json](evidence/cloud-inventory.json). Northflank rejected the originally approved 256 MiB database with `Invalid PostgreSQL addon CPU size: Received 0.1, must be >=0.2`; the supported 512 MiB minimum was accepted without a billing or upgrade prompt.

## What is consolidated

The API already proxies its native static files. Therefore the native file server and production API can share one container, and managed Northflank HTTPS can route directly to it. A separate nginx service, separate static deployment and unused alpha participant server are omitted. Seed statements, statement routing, projection and clustering algorithms are unchanged. The participant UI includes the documented own-marker and preload compatibility fixes.

`generate_dockerfile.py` derives build stages from the existing upstream API/static Dockerfiles, then adds a small supervised runtime. The container exits if either native process dies; `tini` handles process reaping. Database/static readiness is checked. The candidate hosted math Dockerfile adapts upstream COPY roots to build from the Git repository without a named external build context; it retains the upstream dependencies and explicitly runs math_poller.py. Its local rebuild hit Docker VM disk exhaustion and was cancelled; the adapter subsequently built and ran successfully on Northflank. Local tests use the existing successfully built upstream math image with its named queue-rs context. No unrelated images or volumes were pruned. Signing keys and populated env/certificate/scratch files are excluded from builds and injected at runtime.

The owner selected Auth0 Free and completed browser authorization. The dedicated SPA/API/login Action are configured and read back, and public runtime/build values are configured on polis-web. Three synthetic Auth0 server Action checks and an HTTP PKCE login-page preflight passed; the real owner subsequently completed Google/Auth0 login and native owner-account creation. See auth0/ and evidence/auth0-configuration.json. No billing plan or paid feature was changed. Participants remain pseudonymous and need no registration. No development OIDC simulator will be published.

## Qualification

An isolated local PostgreSQL volume/network/project is used; the original LIVE consultation is untouched. Containers enforce 512 MiB/.2 CPU web/math and the stricter 256 MiB/.1 CPU local DB cap; the hosted DB requires 512 MiB/.2 CPU.

- 50 concurrent synthetic clients completed 600 votes without request errors in 21.269 seconds.
- Per-vote latency: median 1.600 s, p95 3.001 s, maximum 3.946 s on this local host.
- The Python engine published 50 participants in two opinion groups from actual recorded TEST votes.
- Initial measured peaks: web 153.03 MiB, math 240.86 MiB, PostgreSQL 128.00 MiB; no OOM kills or restarts.
- Desktop and mobile Chrome show the native map and labelled You marker through the combined service. Anonymous Agree/Disagree/Pass voting works.
- Native administrator browser sign-in, report rendering and authenticated CSV export passed. The initial auth-browser harness blocked the simulator's required Auth0 JavaScript; allowing that asset for the local OIDC page fixed the harness. Participant pages retain no analytics requests.

The process-failure test confirmed a dead native static server exits the combined container with code 1. Restarting web, math and database preserved all 606 TEST votes, 12 statements and 53 participant rows. The original LIVE still has exactly 12 seeds and zero votes.

Evidence: [recovery-results.json](evidence/recovery-results.json), [load-results.json](evidence/load-results.json), [resources.json](evidence/resources.json), [browser-results.json](evidence/browser-results.json). Screenshots are in evidence/ and are clearly synthetic. These local tests do not prove WAN/mobile-device/cloud latency, physical-device compatibility or production-scale capacity.

The production-mode local test simulates Northflank's TLS termination using X-Forwarded-Proto. Port 18081 is a loopback-only qualification endpoint; hosted participant access is now available through the LIVE URL in HOSTED_OPERATIONS.md.

## Reproduce locally

From repository root, with the existing private local env, keys and local-only OIDC simulator:

```sh
python3 hackathon/compact/generate_dockerfile.py
hackathon/compact/local build web math
hackathon/compact/local up -d --wait db web math
# Inject POLIS_LOCAL_ADMIN_PASSWORD securely; scripts do not contain passwords.
python3 hackathon/compact/qualify.py
node hackathon/compact/browser.mjs
hackathon/compact/local stop
hackathon/compact/local start
```

`qualify.py` creates synthetic consultations in the compact database only. Tokens are mode-0600 under ignored scratch/compact. The original LIVE conversation at http://localhost:18080/9tdmki2xse must retain 12 seeds and zero votes. No destructive volume/reset command is needed.

## Hosted gates

Free-only provisioning and US Central are approved. Verify Sandbox plan eligibility, database version/storage/compute eligibility and any build allowance before creating/running resources. Use managed HTTPS, private database networking and linked secrets, mount stable participant signing keys and any required database CA, and apply/check migrations in a controlled job. Build from an approved hackathon-demo revision after source validation. The owner subsequently requested activation; public HTTPS, a verified LIVE QR and real administrator OIDC are now configured. Stop on a paid-plan prompt, quota/billing error, or missing required credentials.

Sources checked 4 December 2026: [Northflank pricing](https://northflank.com/pricing), [live compute plans](https://api.northflank.com/v1/plans), [Auth0 Free](https://auth0.com/pricing).
