# Paseo Park Chronicles — Shared World-Building System

**Purpose:** Give every researcher, art director, artist, builder and reviewer one repeatable method for turning the full Jackson Heights source world into a coherent, playable game world. This system governs future world work across all eight slices. It does not change the approved game, camera, art, map boundary, or approval gates by itself.

**Status:** Operational workflow established; the primary visual-style lineage is reconciled in [WORLD_ART_DIRECTION_RECONCILIATION_2026-12-13.md](WORLD_ART_DIRECTION_RECONCILIATION_2026-12-13.md). The physical world-to-screen transform remains open. This is a process specification, not a new art/camera/slice approval.

## 1. The governing idea

Build one connected, evidence-backed world model, then render it consistently. Do not design independent pictures and try to join them afterward. Geography, source truth, style, playability, and technical assembly are separate responsibilities that must meet at shared interfaces.

Every visible element has two records:

1. **World record:** where it exists, its measured or estimated dimensions, evidence, date, confidence, neighboring connections, and unknowns.
2. **Presentation record:** how it is represented at the selected game view, which approved style/version and asset/module produced it, and whether it is observed, inferred, fictional, or a placeholder.

A polished image cannot upgrade uncertain evidence. A correct source record cannot by itself prove that a scene reads well or plays well.

## 2. Authority and source-of-truth map

When files disagree, stop the affected production step and resolve the conflict in a dated decision record. Do not average values, silently pick a convenient file, or overwrite historical notes.

| Question | Authority | Important limit |
| --- | --- | --- |
| What creative direction is approved? | Josh’s explicit decisions and later superseding entry in `docs/DECISION_JOURNAL.md`; current reconciliation in [WORLD_ART_DIRECTION_RECONCILIATION_2026-12-13.md](WORLD_ART_DIRECTION_RECONCILIATION_2026-12-13.md) | DJ-027 closes DJ-014 for still visual direction; DJ-032 selects current Track A presentation. Stale “medium open” prose is historical. Existing visual references are not blanket promotion approval. |
| Where are streets, parcels, buildings, and observed places? | Dated source records and `data_reference/digital_twin/` metric outputs | Distinguish live queries, cached observations, historical records, estimates, and unsurveyed dimensions. |
| What pixel craft, materials, and palette are expected? | `docs/VISUAL_STYLE_ETHOS.md`, `studio_data/master_palette.json`, `studio_data/eb_materials.json`, approved source plates | `master_palette.json` owns shared/global color swatches; `eb_materials.json` supplies material-specific measurements and pixel-cluster guidance. Neither defines metric geometry. See the reconciliation report for token overlap and precedence. |
| What is the full world boundary? | The established mapped boundary and inventory | Route priority controls order of work, never which in-bound areas are silently removed. |
| What is the runtime camera or world-to-screen scale? | A separately approved measured decision, recorded with `studio_data/world_metrics.json` compatibility values | `metric_world.camera_transform` is currently null. Runtime pixel bands and a good-looking crop are not physical measurements or a production camera decision. |
| What is promoted or approved? | Actual files in `game/`, current audit and Director-owned `state/studio-state.json` | Proofs remain in `proofs/`. An image, technical PASS, or agent role cannot promote art or approve a slice. |
| What are artificial map details? | A separately marked presentation/proof layer | The 419 fixed-seed manhole designs are synthetic placeholders, not observed fixtures and not canonical source observations. |

### Data integrity envelope

Current protected counts are **419 map areas, 12,502 archived building footprints, and 1,349 canonical source observations**. Preserve IDs and coverage. Never delete a place or fixture to make a scene simpler. Do not merge candidates, owners’ filings, or synthetic art into canonical observations without source review and explicit provenance. Unknown, inaccessible, contradictory, and not observed are different statuses; retain the actual one.

## 3. Role system

These are accountable project roles, not a requirement to run a swarm of eight bots. One agent may wear several roles sequentially, but a creator cannot be the independent verifier of their own deliverable. Read-only research and review may happen in parallel when useful; repository writes and asset building follow the single-writer rule.

| Role | Status | Owns | Must not |
| --- | --- | --- | --- |
| **Game Director — Josh** | Existing | Creative choices, acceptance of visible art/play, scope exceptions, asset promotion and all slice approvals | Be asked to inspect code, hashes, schemas, or raw audit logs. |
| **Studio Producer / World Production Lead** | Existing role; formalized here | One current action, work packets, dependencies, lock/quota/schedule truth, truthful factory-board status, handoff and issue escalation | Pretend idle roles are working, run competing writers, or relax a gate to show progress. |
| **World Architect / Geospatial Lead** | Required role | Master metric coordinate frame; street/intersection/block topology; parcel and footprint joins; stable world IDs; transform-ready geometry and coverage map | Bend streets to hide art seams, move observations for composition, or choose a camera by convenience. |
| **Source & Provenance Researcher** | Required role | Dated photos, official/public records, license/attribution, identity/date/confidence, source-to-feature links, unknowns register | Infer current tenant, exact doorway, fixture location, or building detail without evidence. |
| **World Art Director** | Acting assignment: Codex in this session; permanent staffing still open | Versioned visual contract, reference hierarchy, module language, material/lighting/grid rules, whole-scene consistency and visible alternatives when a real choice is open | Unilaterally change Josh-approved direction, claim conflicting decisions are resolved, or equate style fidelity with geographic truth. |
| **Environment / World Artist** | Required production role | Landmark plates, generic building treatments, street surfaces, sidewalks, corners, vegetation and fixture art under the approved art contract; native-scale assembled proofs | Invent real storefronts/signs, alter protected source pixels silently, make independent per-block styles, or author final buildings from code primitives. |
| **Technical Artist / World Pipeline Engineer** | Required before scale-up | Reusable asset interfaces, connector ports, import/filter/color/scale rules, compositing/build automation, source locks, performance budgets and repeatable exports | Decide architecture, style, source truth, or production camera. No hidden promotion in builders. |
| **Level & Accessibility Designer** | Required for playable routing | Walkable routes, collision/door thresholds, curb ramps, crossings, visibility/occlusion, encounter flow and route coverage | Remove mapped geography to simplify a level or claim an image proves accessibility. |
| **Independent Verifier / Visual QA** | Existing role; formalized here | Read-only current-tree verification: source fidelity, topology, appearance, playability, integrations, performance, provenance, and scoped PASS/FAIL | Build or repair the candidate under review, or turn a limited check into a broader approval claim. |

### Roles to establish before the full-world scale-up

The current role map establishes the creative and production chain. Add these accountable functions now so data growth and engine integration do not become late blockers. They are functions that can be assigned to the same qualified contributor at different stages; they are not a request to run simultaneous agents.

| Role | Status / when needed | Owns | Must not |
| --- | --- | --- | --- |
| **World Data Steward / Schema Owner** | Required now for neighborhood-wide inventory | Stable IDs, schemas, source receipts, migration/version policy, duplicate detection, protected counts, and the distinction between observed, inferred, synthetic, and unknown records | Rewrite source geometry, silently merge candidates, or let a display/export become canonical data |
| **Engine Integration Engineer** | Required before any world layer enters the live Godot project | Read-only import contracts, collision/interaction links, save compatibility, deterministic layer toggles, and explicit proof-to-runtime promotion steps | Change art/camera or bypass director/promotion gates |
| **World Performance & Streaming Engineer** | Required before loading neighborhood-wide art and detail in runtime | Memory/draw-call budgets, spatial chunking, level-of-detail policy, load times, and low-end/mobile frame checks against the 16 GB development target | Reduce mapped coverage or visual fidelity without a documented tradeoff and Director review |
| **Neighborhood Context Researcher** | Consult as story/place work expands | Local history, changing use, respectful representation, and questions that require community or archival context; separates documented facts from narrative invention | Treat a single source as present-day truth or invent identities/tenants to fill an art gap |

The **World Art Director** remains the missing named creative-production owner: one person owns the versioned visual contract and reviews corridor-to-corridor consistency. The **World Data Steward** is the missing information-integrity owner. Before scale-up, name both owners and the Technical Artist, Engine Integration Engineer, and Performance Engineer. A title does not confer approval authority: Josh still chooses creative direction and alone approves formal slices.

### Current role assignment and limits — 2026-12-14

Josh remains **Game Director and sole creative/slice approval authority**. For the current world-system work, **Codex is assigned as Acting World Art Director and World Production Lead**. This assignment covers keeping the DJ-027/DJ-032 visual contract coherent, maintaining the style reference hierarchy, translating unresolved items into bounded choices, and coordinating one writer at a time. Codex cannot change approved direction, approve an asset or slice, or act as the independent verifier of work it creates. This is a current-session project role assignment, not a claim that an always-on specialist bot has been staffed.

Codex is also the temporary **World Data Steward** for this derived network graph and its handoff only. The actual metric-graph architecture, environment art, technical-art assembly, engine integration, streaming/performance engineering, accessibility design, neighborhood-context consultation, and independent visual verification remain unstaffed functions. Name/assign each before its gate begins; do not show its factory station as active beforehand. The World Art Director may review consistency, but a fresh verifier must independently judge the assembled corridor.

The full staged work list and decision owners are in [World Building: decisions and backlog](WORLD_BUILDING_BACKLOG_AND_DECISIONS_2026-12-14.md). It is subordinate to Josh's decisions and current relay `next_action`.

### Minimum team for one corridor

Assign one **World Production Lead** to coordinate; one combined **World Architect + Source Researcher** for the read-only source packet; one named **World Art Director** to own the approved contract; one **World Artist** to author; one **Technical Artist** to assemble; one **Level/Accessibility Designer** to check the route; then a fresh **Independent Verifier**. Josh sees a small set of actual normal-size visuals only when a creative choice or formal gate is reached.

On the current 16 GB Mac, keep contributors sequential as required by `AGENTS.md`; agents can prepare independent read-only evidence concurrently only when the platform and task actually support it. Never report parallel roles as active unless they are doing real work. No tool or model name implies capability or quota; check it at task start.

## 4. Canonical world data and asset contract

### World graph before pictures

Maintain one metric world frame in meters with versioned, source-linked feature IDs. Model connected street centerlines, intersections, crossings, block faces, parcel/building footprints, entrances, curb/sidewalk extents, plazas and observed fixtures as linked features. Use real source geometry and record the source date and precision. A map centerline is not a curb survey; a building footprint is not a facade survey.

The current project also has a derived candidate graph at `data_reference/digital_twin/derived_network_graph_2026-12-14.json`, generated by `scripts/digital_twin/build_derived_network_graph.py`. Its deterministic IDs are scoped to the exact compact-geometry file hashes and are not upstream OSM IDs. Exact shared vertices create graph joins; quantized cross-layer matches remain review candidates only. Do not use this candidate for a render or runtime integration until a fresh read-only verifier reviews it.

Each feature carries, at minimum:

- Stable ID and feature type; canonical area/block/face IDs where applicable.
- Source ID(s), URL/archive path, access date, image/frame date if known, license/attribution, and evidence note.
- Geometry in meters and source precision; uncertainty or conflicting source state.
- Observation state: `observed`, `historical`, `inferred`, `estimated`, `fictional`, `synthetic_placeholder`, `unknown`, or `not_observed`.
- Current presentation asset/version, neighbors/connectors, collision/walkability relation, and approval/promotion state.

The renderer must consume the world frame through one named transform. Camera and transform version are separate fields. Until an approved transform exists, label render scale as a prototype and do not backfill metric values from pixels.

### Asset and connector interface

Every reusable art module declares: module ID/version; covered feature IDs; source/evidence status; world-space bounds; rendered pixel bounds at the named transform; anchor/origin; front/side/depth conventions; neighbor connector IDs and exact boundary coordinates; walkable/collision areas; foreground/background occlusion order; palette/material/style version; texture filtering and integer-scale rule; alpha rule; and normal-size plus 4× preview paths.

Core module families include straight avenue segment; through-street segment; intersection core; each corner/curb-return; crosswalk and lane-marking set; sidewalk slab/ramp/landing; facade frontage/side wall/roof edge; garden/planting edge; plaza; generic unsupported frontage; and observed street fixture. Each connector specifies its continuation direction and world-space boundary. Repeated modules must not create broken paths, duplicated crossings, orphan curbs, floating trees, or incompatible material seams.

Generic art may fill an evidence gap only as an explicitly generic, non-assertive rendering treatment. It may not add a named tenant, sign, exact floor count, doorway, date-specific alteration, or observed fixture. Proof placeholders remain visibly marked in their asset metadata and kept out of canonical observations.

### Visual style contract and lock

The Art Director maintains one small versioned contract sourced from existing approved decisions and style anchors. The current [Track A style contract v1](WORLD_STYLE_CONTRACT_TRACK_A_V1_2026-12-14.md) records statuses and source hierarchy; its lineage is reconciled in [the decision report](WORLD_ART_DIRECTION_RECONCILIATION_2026-12-13.md). It points to canonical palette/material files instead of copying their values into another competing table. It specifies pixel lattice and resampling; outline weight and color; material cluster size/noise; light direction and shadow temperature; facade/side-wall/roof treatment; street/sidewalk/curb/crosswalk grammar; vegetation edge and overlap treatment; sign/text policy; actor and street-furniture scale diagnostic; and connector-seam examples.

For every rule, label it `locked_by_director`, `derived_from_approved_reference`, `prototype_only`, or `open`. Record a source image/example and owner for open items. The rendering direction and Track A display family are already selected; no agent should reopen them by repeating stale status prose. The physical metric-to-screen transform and any future framing change remain open. If a later proof reveals a genuine creative tradeoff, show a mobile-friendly image pair or annotated crop and ask only that choice. Do not make every corridor wait on Josh for technical details.

## 5. Production stages and gates

| Gate | Owner | Required artifact and pass condition | Stop/escalation |
| --- | --- | --- | --- |
| **0. Scope and baseline** | Producer + Architect | Existing scope/IDs, dirty-tree record, writer lock, protected counts and current PASS/FAIL stated | Resolve conflicting tasks or writer lock before writing. |
| **1. Source packet** | Researcher + Architect | Feature inventory with dated evidence, geometry, provenance, confidence, unknowns and route relations | Unsupported detail stays unknown/generic; no invented claims. |
| **2. Visual contract** | Art Director | Versioned rules tied to approved decisions and source plates; contradictions and open choices explicit | Josh decides only actual art-direction choices. Do not declare a new lock from agent consensus. |
| **3. Metric layout** | Architect + Level Designer | At least one complete continuous corridor graph; all crossings/curbs/entrances connect in the shared frame; route is walkable | Metric or access uncertainty is recorded. No picture-first layout or local rescaling. |
| **4. Kit and connector test** | Artist + Technical Artist | One example of each required module and every connector in one proof scene; no missing asset/neighbor interface | Fix the reusable rule, not a one-off crop, when the same seam repeats. |
| **5. Corridor build** | Artist + Technical Artist | Source-backed anchor locations plus generic, labeled gaps; whole corridor assembled from the same kit; inventory coverage updated | One named writer; do not modify live `game/` during proof. |
| **6. QA** | Fresh Verifier | Separate verdicts for geometry, source fidelity, style, connection, playability/accessibility, technical build/performance and provenance; normal-size + 4× visuals | Any blocking FAIL stops promotion; state exactly what passed and what did not. |
| **7. Director review** | Josh, supported by Producer | Actual mobile-friendly normal-size screenshots/video or playable proof; visible alternatives only if there is a creative tradeoff | Josh accepts/rejects visible creative direction; no technical burden. |
| **8. Promotion and expansion** | Producer + Technical Artist; Director for required gate | Explicitly authorized asset move, fresh live capture, updated audit/relay and source receipt; only then repeat for next corridor | Never infer promotion, production camera, or slice approval from proof review. |

### Acceptance scorecard (separate verdicts)

Never compress these into one green light:

1. **Coverage:** all in-bound IDs remain accounted for; unknowns and pending sources remain listed.
2. **Geographic topology:** streets/crossings/corners connect to source geometry with no silent displacement.
3. **Source fidelity:** each asserted building/storefront/sign/fixture is supported to the level asserted; exact preserved pixels are checked when claimed.
4. **Visual consistency:** materials, pixel lattice, scale, line weight, lighting, vegetation, street surface and module joins follow the same versioned style contract at normal size and 4×.
5. **Playability and accessibility:** entrances, crossings, sidewalks, curbs/ramps, collision and route traversal work in the running game.
6. **Technical integrity:** assets import/build, connector bounds and transforms match the manifest, no unsupported runtime mutation, and agreed performance budget holds.
7. **Approval and promotion:** recorded separately by the correct owner.

## 6. Preventive checks for future problems

- **Style drift:** version and hash the art contract and canonical references per batch; compare the final assembled corridor, not only isolated assets.
- **Bad joins:** maintain explicit connector ports and a world-level road graph; run edge/coordinate continuity checks before material detail.
- **Geometry/style confusion:** keep metric truth, screen projection and decorative art as separate layers and separate QA verdicts.
- **Unsupported facts:** link each visible identity/date-sensitive detail to source evidence; use generic appearance or leave unknown when evidence is absent.
- **Scale creep:** compare multiple landmarks and the actor in the same transform; do not change the scale independently for each screen.
- **World shrinkage:** reconcile the coverage ledger before/after each build; the opening route prioritizes sequence, not boundary.
- **Prototype leakage:** stage in `proofs/`; builders default to no runtime promotion; promotion requires explicit action and fresh capture.
- **False agent concurrency:** board only actual local signals, show one writer, blocked roles, evidence and last update; do not animate fictional staff or imply game rendering is streaming live.
- **Quality debt:** retain named failures and retry caps; repeated seam failure triggers a connector/architecture fix or a scope decision, not endless crops.
- **Overload:** divide work by bounded corridor/discipline; parallelize read-only source work where safe, serialize shared checkout writes and art assembly.

## Missing measurements and authorized estimates

**Close-enough fidelity target (Josh, 2026-12-14):** “A close enough twin is perfect for me.” Preserve the full in-bound area/feature coverage; approximate individual shells, storefronts and ordinary details with best-available evidence and labeled estimates. A small record conflict does not block routine corridor work. Investigate further only when a difference would materially affect identity, orientation/navigation, play, accessibility/safety, period identity, or a Director-owned decision/gate. Otherwise state the uncertainty, pick a sensible proof-level approximation and continue. This target does not satisfy measurement-dependent camera/runtime or promotion gates by itself.

When Josh has authorized best-effort estimating, continue from in-project geometry, public records/images, and comparable building typologies without asking him to restate that direction. Keep estimates in a dated proof layer with source, method, range/confidence, and explicit synthetic/provisional status. Do not overwrite observed/canonical rows or silently promote estimates into world/runtime metrics. Preserve creative decisions Josh left unresolved unless the new direction specifically includes them.

## 7. Production-board representation

The existing phone/desktop board should show a corridor as a flow through: **Source → World Graph → Style Contract → Modules → Assembly → QA → Director Review → Promotion**. Each card shows the accountable role, the actual active agent (if any), state (`queued`, `active`, `blocked`, `review`, `done`), last real signal, next dependency, and a proof image when one exists. Display the single-writer line and unresolved decisions. A named role without an assigned worker is `unassigned`, not active. The board is a truthful production view; it does not launch workers, change the game, stream Godot, or approve work.

## 8. Immediate project use

The present Slice 1 behavior result remains **PASS (38/0)** and coherent visual result remains **FAIL**. The source-locked intersection attempt preserved its protected pixels but failed the full-scene continuity review. The style-lineage reconciliation is complete; next is a source-linked road-network and connector-coverage ledger for the existing world graph, without art or camera changes. Full-corridor art still waits on the measured world-to-screen transform and a complete connector proof. Do not alter the live game, select a new production camera, or treat the synthetic 419 manhole layer as sourced art.

## 9. Work-packet template

```text
Corridor / area IDs:
Current task and owner role:
World boundary and adjacent connector IDs:
Metric geometry sources and confidence:
Photo/source evidence, dates, license, attribution:
Observed details / unknowns / generic placeholders:
Approved art-contract version and open decisions:
World transform and camera status:
Assets/modules to create or assemble:
Protected files/counts and no-touch limits:
Proof output paths:
Required checks (coverage, geometry, source, style, playability, technical):
Independent reviewer:
Promotion/Director gate (if any):
Retry cap, stop condition, next action:
```


## Hybrid Matched-Art Production Strategy & Street-Sign Orientation Rule (2026-12-14)

- **Hero landmarks & Slice 1 corners (bespoke matched plates):** Major story landmarks and key intersections (Post Office, 79th St corner, P.S. 69Q, Robert Morris, Diversity Plaza, Roosevelt Ave under the 7) are authored as cohesive style-matched pixel-art plates anchored directly to approved plates and dated street photos—never code-drawn buildings or code-drawn street furniture.
- **Ordinary neighborhood blocks (reusable matched-art Queens kit):** The hundreds of everyday residential and commercial blocks in between use a reusable modular kit (rowhouses, pre-war apartment fronts, storefronts, sidewalks, curbs, crosswalks, trees, and props) created in the same matched-art pipeline so the entire 419-block neighborhood stays consistent without stitching hundreds of giant one-off murals edge-to-edge.
- **Playable layering in Godot:** Foreground objects (street trees, mailboxes, streetlight poles, parking signs, hydrants, Citi Bike docks) are sliced or authored on separate Y-sort layers above the background plate so Jusselia walks behind and in front of them cleanly (with local canopy fade on trees) and can inspect individual objects.
- **Mandatory NYC Street-Sign Orientation Check:** Before any corner or intersection visual is presented to Josh, verify all three checks:
  1. **Exact NYC wording** (`37 AV`, `79 ST`, etc.—never `37 ST` for 37th Avenue).
  2. **Parallel blade alignment:** Every street-name blade must run **parallel to the street it names** (the blade parallel to the avenue carries the avenue name; the angled blade parallel to the cross-street carries the cross-street number).
  3. **Traffic direction:** `ONE WAY` arrows must match real mapped NYC traffic direction.
