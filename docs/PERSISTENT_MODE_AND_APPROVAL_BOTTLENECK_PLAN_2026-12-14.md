# Persistent Mode and Approval Bottlenecks — Proposal — 2026-12-14

**Status:** Proposal for Josh. No project rules, permissions, or schedules were changed by this note.

## What Persistent Mode means

OpenAI's Persistent Mode is a Codex setting for GPT-6.3 Astra. It gives one request more time to work through a difficult task, sometimes for hours and up to a day. The model can use tool results to revisit its earlier assumptions. The API version is still in beta. It is a long-running task mode, not a recurring timer and not a quota reset. See [OpenAI's announcement](https://openai.com/index/introducing-gpt-6-3-astra/) and [Persistent reasoning docs](https://developers.openai.com/api/docs/guides/persistent-reasoning?site_locale=en).

Antigravity uses different controls. Its `/schedule` command starts a timer or polling loop in the current conversation. Its `/automation` command creates recurring work that can run when the conversation is closed. Google's [Antigravity guide](https://codelabs.developers.google.com/getting-started-google-antigravity) explains the difference.

## How it fits Lina Siete

Use Persistent Mode for one hard task with a clear end, such as reconciling one corridor's sources, recording the evidence, checking area coverage, and handing off. Give it the same project folder, one writer, a finish condition, and the current stop rules. Do not use it to keep searching after the required evidence is absent. DWB24 is an example: no same-place measured-ground/Track-A-pixel pair appeared, so the correct finish was to record the gap and stop.

Keep the existing 8-minute Codex heartbeat for task continuity and the quota check. Keep Antigravity's five-minute watcher paused until its displayed baseline quota returns; then resume one watcher only. Persistent Mode does not replace either schedule.

## Proposed low-review default

| Work | Default | Josh review |
| --- | --- | --- |
| Dated source notes, ordinary building estimates, coverage indexes, links, handoff notes, and routine fixes inside an authorized scope | Agent completes and checks these without stopping for each step. Mark estimates and unknowns clearly. | Only if the evidence creates a real choice about identity, navigation/play, safety/access, period identity, or a visible creative result. |
| Proof-only visuals and technical diagnostics | Keep them separate from the live game. Run the useful checks and report the result. | Review only when a visible creative choice or a formal gate is reached. |
| Derived transforms, graph integration, safety/access certification, live game changes, camera/scale changes, asset promotion, and slice approval | Stop at the existing evidence and review gates. | Josh decides the creative or formal approval. A separate verifier remains needed where the project already requires one. |
| Paid overages, private project data sent outside the Desktop project, permission bypasses, or destructive changes | Do not proceed. | Require a separate explicit authorization where the action is allowed at all. |

## Practical change for today's work

The current [production flow](PRODUCTION_FLOW.md) already says agents should carry routine work through research, build, checks, fixes, and handoff without asking Josh to repeat “continue.” Josh has also authorized best-effort, dated building estimates. Those rules were enough for DWB20–DWB24; no new creative approval was needed. The work that stopped was blocked by quota or missing source evidence, not a Josh review step.

The useful next improvement is to keep one bounded task in the relay, batch routine note work, and interrupt Josh only for the decisions in the table above. Keep all existing game, camera, access certification, promotion, and slice gates. No change to those rules is proposed here.
