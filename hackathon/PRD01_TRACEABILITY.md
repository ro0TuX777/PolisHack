# PRD-01 capability assessment and acceptance traceability

Initial assessment, before custom application changes, 4 December 2026.

| Requirement | Classification | Implementation / qualification |
|---|---|---|
| Title, question, introduction, 12 seeds | CONFIGURATION | Native topic/description and seed API; exact approved wording |
| Agree, Disagree, Pass and persistence | NATIVE | Native vote API and PostgreSQL |
| No participant registration | CONFIGURATION | Anonymous participant JWT; disable auth_needed_to_vote/write and subscriptions |
| Participant map | CONFIGURATION | Legacy client, vis_type=1; active vis2 draws blue ring |
| Own position identity and label | CUSTOM | Browser exposed missing You label and anonymous self-bucket projection ID; add label and correct self lookup, with recorded-vote movement test |
| Insufficient data | NATIVE | Native seven-participant visualisation threshold and help message |
| Updated positions and grouping | NATIVE | Python PCA/k-means and legacy polling; controlled TEST only |
| Statement moderation | CONFIGURATION | strict_moderation=true; seed statements preapproved |
| Aggregate reporting | NATIVE | Native reports, moderation statistics and math data |
| Complete statement CSV counts | CUSTOM | Expose already-calculated Pass count alongside Agree/Disagree |
| Report origin on local custom port | CONFIGURATION / CUSTOM | SERVICE_URL build arg plus production DefinePlugin forwarding; preserve current port in admin/report links |
| Individual-level export privacy | CUSTOM | Export route currently accepts report capability URL without moderator authentication; minimal permission check and authenticated download needed |
| Disable third-party analytics | CUSTOM | Legacy participation/report templates include unconditional scripts; remove for demonstration build |
| TEST/LIVE separation | CONFIGURATION | Dedicated conversations, no LIVE synthetic votes; author bookkeeping from seeding is native |
| Desktop/mobile compatibility and screenshots | NATIVE | Qualify existing client using independent headless Chrome |
| Northflank HTTPS and public QR | BLOCKED | Account access, resource and public deployment approval remain outstanding |
| Local QR | CONFIGURATION | Generate clearly labelled local-only QR; public QR follows real hosted URL |
| Offline identity verification, million-user objective | DEFERRED | Future backlog; no verified-voter or representativeness claim |

No replacement frontend, custom statistics, political analysis or new statement-routing logic is proposed. Backend API qualification alone is not browser acceptance. The privacy fixes are narrow changes required by PRD-01 section 8, subject to focused validation.
