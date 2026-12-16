# Lina Siete Studio production flow

Josh is the Game Director. Agents own routine research, implementation within approved scope, technical review, and the first record of any correction they receive. Josh judges visible creative results and owns formal slice approvals. He should not need to send repeated “continue” messages to move routine work along.

## Destination and current station

- **First playable block:** Slice 1. A walkable 37th Avenue block, one working Post Office entrance and return, cohesive art at playing size, grounded geography, and Josh's approval of a moving Godot result. The exact acceptance tests are in [What Finished Means](WHAT_FINISHED_MEANS.md).
- **First complete case:** Slices 1–6, including investigation, battle, shops, Spencer/save, and a resolved case outcome.
- **v1 Episode 1:** Slices 1–8, adding the connected Jackson Heights core, audio, polish, credits, and release checks. This is a scoped first release, not the entire long-term world.
- **Current formal status:** Read the Josh-owned approvals in `state/studio-state.json`. A prototype or proof can be progress without being an approved slice. Do not turn `0 of 8` into a fake percent-complete estimate.

Map coverage applies to every block and feature inside the established digital twin boundary. Use the opening route to stage the first walk and decide the order of asset work. Record geometry and asset completion separately. See [the digital twin and opening route](DIGITAL_TWIN_AND_OPENING_ROUTE_2026-12-13.md).

## One production batch

1. State one deliverable a person can see or play, its owner, the source/quality checks, and what would make it done. Keep one primary slice deliverable in progress at a time; bound any research detour to a decision it can change.
2. Agents continue independently through the authorized routine work: gather sources, make a reasonable attempt, inspect at playing size, run meaningful technical checks, fix material issues, and record the result. Do not ask Josh to say “continue” between those steps.
3. Stop for Josh only when a visible creative tradeoff cannot be resolved from prior direction, an existing project gate requires his choice, or new scope/irreversible action needs authorization. Bring a concrete, reviewable result and one plain-English question. Technical review stays with agents.
4. At handoff, update `docs/AUDIT_STATUS.md` and `studio_data/relay_handoff.json`, including its `director_board` summary. Record a received correction in `docs/DIRECTOR_COLLABORATION_LOG.md`. The board reads those files directly and never changes approval state.
5. Measure throughput only from completed, approved work. Until Slice 1 and repeatable approved-asset production have measured cycle times, show the v1 date as unknown rather than inventing a forecast.

## Production board

Double-click [Open Lina Siete Production Board.command](../Open%20Lina Siete%20Production%20Board.command). A Terminal window keeps a read-only local server running, and the board opens in the default browser. It checks local work signals every two seconds and reloads formal status when the existing approval or relay file changes. It has no separate progress database and cannot approve a slice. Closing the Terminal window stops it.

The board is a window into active local agent work. It does not launch work or send notifications. Between active sessions its machines are idle. A future notification requires a separate scheduled run that has actually been created and verified; the words “agents work next” alone do not schedule one.

The board already reflows for phone-sized screens, but its normal server binds to `127.0.0.1`, so it is desktop-only. To view it from an iPhone on the same trusted Wi-Fi, run [Share Lina Siete Production Board on Wi-Fi.command](../Share%20Lina Siete%20Production%20Board%20on%20Wi-Fi.command). That optional mode binds to this Mac’s selected local IPv4 address, uses a random bearer link, serves only the existing read-only board/API and proof images, and prints the link for Safari. Keep the Terminal window open; stop sharing with Ctrl-C. Anyone on that network who receives the link can view it. The link is unencrypted HTTP, so use a trusted private Wi-Fi network and do not post or forward it. The default launcher stays loopback-only.

This is a production status view, not eight concurrent workers or a live Godot video stream. The current architecture runs one bounded writer at a time; research, build, review and QA roles may be represented as stations, but only the role actually reporting work should animate. The board’s existing two-second activity refresh and three-minute stale timeout remain the source for that animation. Latest proof is a still image.

The older `Open Lina Siete Studio.command` currently points to `tools/station.py`, which is absent from this checkout. The production board is a separate status view; it does not restore or replace the older studio app.

The board shows station 1–8, three useful finish lines (block, case, v1), what agents are doing, what finished, the next deliverable, whether Josh is needed, and the latest visual proof. Its eight-part robot lights up only when Josh formally approves a slice. Its five work machines react to actual local agent signals. It is a production window, not a frame-by-frame feed from Godot.

## Live factory signals

Local agents report real transitions with `python3 scripts/production_activity.py`: `start`, `step`, `heartbeat`, and `finish`. A task moves through research, build, verify, package, and review only when an agent reports that work. The current task, short activity feed, and optional proof image appear on the board within about two seconds. The animation pauses after three minutes without an update, so an abandoned task does not appear active.

These signals live only in the Mac’s temporary directory. They are not a second collaboration log, approval record, or progress percentage. The repository collaboration log remains the learning source of truth, `state/studio-state.json` remains the approval source, and `studio_data/relay_handoff.json` remains the current handoff. Gemini web cannot write a local signal. Gemini Mac Task mode can read the connected project folder, but automatic activity-signal emission has not been verified; a local agent records its handoff.

Example for agents: `python3 scripts/production_activity.py start --agent Codex --task "Slice 1 proof" --step research --detail "Checking dated photos"`; then `step --step build --detail "Composing proof"`; finally `finish --detail "Proof and review saved"`. Heartbeat only while the agent is actually working. Josh never needs to run these commands.

## Work until a real stop

During an active session, agents keep moving through bounded authorized work instead of stopping after a status answer. They can route a heavy read-only or proof task to the Gemini Mac Task app with the current Desktop project folder connected, or to the installed Antigravity CLI with a sandboxed local task. The agents run sequentially on this Mac and a local agent checks each result before updating the project. Codex and Antigravity usage can be checked directly; switch only after an actual limit or practical blocker, not because one agent merely has more theoretical quota. Never pay for overages automatically. Existing writer-lock and creative gates still stop changes that need Josh.

This is also the method for an impromptu request: Josh can message at any time and the active agent starts the next authorized batch immediately. The scheduled lane below resumes from the same repository handoff; it is not a second production plan.

### Shared next action and quota failover

`studio_data/relay_handoff.json` carries the single authoritative `agent_failover_protocol.next_action`. Each action names its preferred agent and fallback, bounded scope, protected inputs, acceptance evidence, retry limit and stop conditions. A verified quota limit changes the owner only: the fallback continues that same action immediately, without waiting for a reset or duplicating completed work. If a required tool or permission is unavailable, stop only the dependent step, record the concrete blocker and continue independent authorized work. At every handoff, save the evidence, update the result and next action in the relay/audit, and keep the active heartbeat aligned with that same next action.

## Scheduled and impromptu work

Josh selected a 30-minute cadence on 2026-12-12. The **single local Codex heartbeat** named `Lina Siete Studio 30-minute continuation` is `ACTIVE` as ID `eb4a1e47-2e85-4d7a-93d6-9b8c1c387f65`. Its saved configuration was read and confirms `target_thread_id` `01a271d8-9850-7e52-af25-fc8b5f58c770` (the receiving chat), this chat. The previously misbound ID `fa8fdf9f-9d7d-40a1-97d1-bba8d7d1acc9` was deleted; its config file is absent. The earlier schedule (`7c29133e-92a3-443c-94c0-9d2fa064ee7c`) is historical. The first scheduled execution was observed on 2026-12-12 at 10:56 PM ET and completed a bounded local proof review; notification receipt is still unverified. This chat's startup cwd is a generated output workspace, not a Desktop-root checkout; `/Users/computer/Desktop/Lina Siete Studio` remains the only project source in the heartbeat prompt and repository handoff. The scheduler wakes the agent; the production board only displays reported work. A local run needs the Mac and desktop app available, and delivery can be delayed. If an impromptu batch holds the repository writer lock, a scheduled run must wait or skip accurately rather than collide with it.

Each run reads the **current** `/Users/computer/Desktop/Lina Siete Studio` files, checks the writer lock and actual quotas, performs one bounded authorized batch, verifies it, updates the existing audit/relay/log where applicable, and reports a plain-English result. It uses Gemini Mac Task or sandboxed Antigravity sequentially for suitable heavy work when available. Codex still spends some capacity coordinating the run, so this cannot be a Gemini-only background worker. No paid overages or permission bypasses. The current chat's Codex model was reported as `gpt-6.1-sol` High when the schedule was created; the heartbeat tool does not expose a separate model/effort selector. Verify the model for any fresh chat before assigning it work.

For chat rollover, use a visible context meter when available and make a durable repository handoff around **80% used**, before reaching the limit. Start a fresh local Codex chat against the Desktop repository and transfer the *single* heartbeat if the app supports that. Numeric context telemetry remains unavailable. Rollover was verified on 2026-12-13. The same automation ID was updated from the current receiving chat and its saved config targets `01a2729c-9d6d-7e10-b610-95ed45bbb576`; exactly one active Lina Siete schedule remains. The active prompt now follows the relay's official-record authorization gate and remains 30-minute. Both heartbeat creation and prompt updates with destination thread bind to the calling chat: issue those edits from the owning chat and verify the saved target_thread_id after every change. A successful update response alone does not prove the binding was preserved. If only an estimate is available, hand off early and say it is an estimate. Do not create duplicate schedules or claim a fresh chat has taken over until it has read the repository handoff.

## Planning checkpoints and action batches

Josh proposed ChatGPT for thinking and Gemini/Antigravity for actions on 2026-12-13 because Codex had reached a usage limit despite the extra external capacity. Use ChatGPT as a checkpoint planner and final reviewer. Give Gemini/Antigravity a complete bounded batch—research, images, implementation, its own detailed reasoning, tests, captures and permitted repairs—with protected files, acceptance criteria and an exact stop. Ask for one concise result and the evidence needed for review. Avoid narrating, polling or rethinking every external action through Codex; another Codex chat or subagent still draws on account usage.

Check actual quotas at batch boundaries, preserve Codex capacity for final review, and check before choosing a fallback. OpenAI currently documents shared ChatGPT/Codex allowances for Plus, Pro and Business; moving reasoning to another ChatGPT window is not a dependable separate budget. Task/model/context/reasoning affect usage. Sources checked 2026-12-13: [shared allowance](https://help.openai.com/en/articles/20001625-understanding-chatgpt-and-codex-usage-limits), [Codex usage](https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan).

Extra Gemini quota does not grant filesystem or UI permission. If an external action is denied, respect that denial and distinguish the capability problem from a usage limit. A small authorized host bridge may be needed for native Godot rendering or file placement; do not quietly turn it into a full Codex implementation batch. Preserve one writer, one 30-minute schedule, the authoritative Desktop source and the existing proof/live-game/camera/promotion/slice gates.

## Model and effort selection

Recheck availability before every substantial assignment; the 2026-12-12 local Antigravity CLI menu and published recommendations are a starting point, not a permanent model inventory.

| Work | Initial choice | Escalate when needed |
| --- | --- | --- |
| File search, routine source check, small bounded edit | Antigravity `gemini-4-hydrogen-low` or `-medium` | Carbon High for a material ambiguity or hard cross-file judgment |
| Architecture, difficult code reasoning, independent review | Antigravity `gemini-4-carbon-high` (used successfully locally) | Neon High/Extra only if account access is verified and the problem warrants it |
| Isolated image proof | Antigravity built-in `image-generator` when the proof is authorized | Verify the generated image itself; the tested tool did not reveal its exact Nano Banana version |
| Codex coordination or fallback | Use the model and effort actually shown by the local thread; this heartbeat currently inherits Sol High | Reserve sustained Codex reasoning for tasks that cannot be completed and verified through the available Gemini routes |

`agy models` lists local Antigravity model IDs; `agy usage --json` reports its Gemini group limits. Codex `get_usage_limits` reports account usage. Gemini Mac Task model and quota controls may differ from the Antigravity CLI, so inspect its actual selection rather than assuming one shared menu or quota. Low/medium effort saves capacity on routine work; high/extra effort is for concrete complexity. Never spend a model's remaining quota solely to exhaust it.
