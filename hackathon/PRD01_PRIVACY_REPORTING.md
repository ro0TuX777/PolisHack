# Privacy, moderation and reporting

## Participation and moderation

Participants need no real name, email, official ID or external social account. Authentication-to-vote/write is disabled; system-generated anonymous JWTs identify activity. Subscriptions are disabled. Participants appear anonymous in the interface, but records are **pseudonymous**, not guaranteed anonymous: the service stores identifiers and vote histories. The consultation's approved warning against personal/confidential information is unchanged.

A participant token is stored per consultation in browser localStorage. Same browser/profile/origin survives refresh (tested). Clearing storage, using private browsing, another browser/device or another origin can create another participant; this does not verify unique people, New Zealand residency or voter eligibility. Do not collect real participant data in the TEST conversation.

Strict moderation is enabled. Approved seeds are immediately votable; new participant statements are pending and absent from the public listing until a moderator accepts them. Submission, pending visibility, acceptance and subsequent visibility were tested in TEST only. No additional LIVE statements were created.

## Access and logging

Admin functions remain OIDC-protected. CSV exports now additionally verify consultation moderator/owner permission; a report link alone is insufficient. Anonymous callers, participant tokens and an unrelated OIDC account were refused across seven CSV files; the owner succeeded. The report uses authenticated fetch downloads. CSV output is described as pseudonymous and restricted. Aggregate report links are native capability URLs and should be shared deliberately; no LIVE report URL has been created or published.

Unconditional Simple Analytics scripts/noscript pixels were removed from the legacy participant, admin and report templates. Google Analytics IDs and optional telemetry keys remain unset. Browser participant tests recorded no external requests. External AI, DynamoDB, object storage and advanced narrative services are not part of the tested workflow.

Logging review: nginx retains IP address, path and user agent in access logs; query parameters and Referer query/fragment are stripped by upstream nginx configuration. Development Morgan logs can include query strings such as participant IDs. Debug request-body logging exists in development code but the configured default log level is warn, so it is not enabled. Error/client-error logs and the local OIDC simulator also exist. Therefore this environment is not log-anonymous. Before public deployment, set appropriate log levels, retention/access controls and privacy notices; never publicly expose the simulator, database or debugger. No confidential legal information is qualified for this environment.

## Native reporting

The native report shows voter totals, grouped participant totals, recorded responses, statement totals, opinion group sizes, representative statements, common-ground/consensus and disagreement views. The raw mathematical response includes group-votes, repness, consensus and group-aware-consensus. The statement CSV already calculated Pass totals internally; PRD-01 exposes the missing `passes` column alongside `agrees` and `disagrees`.

Report statement-bar tooltips use respondents to that statement (`S`) as the denominator: Agree/S, Disagree/S and Pass/S. Unseen statements are not Pass. Group bar lengths can use the full group size, while tooltip percentages use those who responded. Percentages are rounded down in the native UI and may not sum to exactly 100%. Raw agreement differs from statistical representative/consensus scores, which consider patterns across participants/groups.

Native CSV vote history and current analytical views have different purposes; label the source and observation time when comparing totals. The added Pass count follows the existing CSV counting convention. No custom political analysis, electoral outcome, verified-voter count or representative-New-Zealand sample is claimed.

## Future backlog — DEFERRED

- Offline identity verification with pseudonymous online participation: define trust model, separation of identity/vote stores, duplicate prevention, consent, retention and legal requirements before implementation.
- Physical iOS/Android devices and Safari/Firefox acceptance.
- Inclusive accessibility review with assistive technology and a non-graphical equivalent of the opinion map.
- Large-scale participation, including one million participants: capacity planning, privacy assessment and representative research methodology; no capability claim today.
- Agreed legal-team branding/terminology and privacy notices after requirements approval.

No identity registry, blockchain, government integration, new cryptography or clustering algorithm is implemented.
