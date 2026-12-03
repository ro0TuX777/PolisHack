# Participant visualisation findings

Use the supported legacy participation route `/<conversation_id>` for this tranche. `vis_type=1` enables PCA visualisation; `0` disables it and `2` selects top comments. Native statement routing is unchanged.

The legacy client currently renders its active graph using `client-participation/vis2`. It shows a blue ring, not a red dot. The older D3 `VisView.js` implementation contains a You label but is hidden by the active template. PRD-01 adds the label/accessibility name to the active ring. Browser inspection also exposed a missing participant ID when projecting an anonymous self bucket; the correction uses the existing participant's recorded votes. The PCA and clustering algorithms are unchanged.

The newer Astro/React client has an aggregate PCA visualisation, refreshed one second after local vote/comment events, but no equivalent explicit participant-self projection was found in its rendered components. It is not the selected participant route. It remains available locally for upstream compatibility but is not required in the reduced hosted proposal.

The legacy store polls math about every five seconds while the page is visible, then updates the graph; active ring animation lasts 1500 ms. New votes can trigger native reprojection as well. Python worker vote/moderation polling is configured to roughly one second locally. Processing, API caching, browser scheduling and animation add latency; this is not a guaranteed real-time SLA.

The native interface hides the opinion map below seven participants in the published math base clusters and says it will appear once seven participants have begun voting. This is a display threshold, not proof of meaningful statistical results. Math admission normally uses min(7, statement count) recorded votes per participant, with a native greedy admission floor that can admit lower-vote participants in small conversations. Ask attendees to respond to at least seven statements, preferably all twelve; do not promise every voter will immediately be grouped.

Python performs PCA projection and native base/group k-means. Group candidates generally span two to five groups, selected using silhouette scores and native smoothing. Similarity groups and their sizes describe this sample; they are not electoral majorities. Additional votes can move positions and change groups, and repeated views may differ as the mathematical basis evolves. No position or motion is generated independently of recorded responses.

Captured evidence: 28 TEST participants in 2 math groups; one browser participant moved 98.96 rendered pixels after additional actual TEST votes and math_tick 16→18. LIVE starts with no recorded votes and shows the native insufficient-data state.

Source references: `client-participation/js/views/participation.js`, `js/stores/polis.js`, `js/templates/participation.handlebars`, `vis2/components/graphParticipants.js`, `client-participation-alpha/src/components/VisualizationContainer.tsx`, and `delphi/polismath/conversation/conversation.py`.
