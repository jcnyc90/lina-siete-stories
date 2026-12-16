# Lina Siete Studio — Agent Operations Reference

Situational operational guides moved out of `AGENTS.md` / `GEMINI.md` to keep the core rules lean and high-signal. Open this file when working on capacity handoffs, Colab GPU runs, the live production board, interior floor plans, or formal collaboration-log maintenance.

## 1. Capacity Failover & Tool Chain (Josh, 2026-12-12 to 2026-12-14)
- **Sequential single-writer work:** Target the **16 GB MacBook Air M4** with zero paid APIs/billing and zero heavy local AI model weights on disk.
- **4-tier capacity fallback chain** (on confirmed Codex or Antigravity quota limit, continue the same `next_action` immediately without waiting for reset):
  1. **Gemini Mac Task** (connected to `/Users/computer/Desktop/Lina Siete Studio`) for specs, planning, checklists, scripts, and QA.
  2. **Termius (SSH over Tailscale from Josh's iPhone/Mac)** for one-line host execution when Mac apps (`Godot.app`, `Blender.app`) are blocked in Gemini's macOS sandbox.
  3. **Prepaid Google Colab (`~/.local/bin/colab`)** for GPU-backed Style-LoRA or batch QA (weights stay on the VM; never use Colab for characters or raw/base SDXL; run T4/L4 `< 30 min` autonomously, ask before A100/H100/TPU or `> 30 min`, always `colab stop` and confirm `colab sessions` is empty).
  4. **Local Qwen / OpenCode** for local read-only extraction, drafting, or offline coding within the 16 GB M4 RAM budget.
- **Model & context routing:** Check actual quotas and model menus at task time; never invent model names. Codex Luna 6 High is confirmed. When a chat approaches ~80% context, save a concise handoff and roll over to a fresh Desktop-folder chat.

## 2. Live Production Board & Unattended-Work Truth
- Call `python3 scripts/production_activity.py start|step|heartbeat|finish` during substantive local work (`--step` in `{research, build, verify, package, review}`). Signals are transient in `/tmp` and pause after 3 minutes of silence; never claim an idle board will keep building.
- Only promise unattended continuation or notifications after a scheduled local run is configured and verified.

## 3. Digital Twin Coverage, Interior Floor Plans & Close-Enough Fidelity
- **Close-enough real-world fit (Josh, 2026-12-14):** Represent every in-bound mapped area (`419` areas, `12,502` footprints, `1,349` observations), using best-available dated sources plus labeled estimates for ordinary details. Spend deeper research only where a gap changes recognizability, navigation/orientation, play, accessibility/safety, period identity, or an active gate.
- **Interior Floor Plans (`DJ-028` / `I1-C`):** Match real floor plans ONLY for Named Hero Locations (`78-02` Post Office lobby, `Apt 4B` at `32-66 80th St`), Public Buildings (`P.S. 69Q`, CUNY Law Clinic, libraries, courts), and Chain Stores (`Starbucks`, `CVS`). Keep local shops, cafés, general residential, and fictional rooms as flexible 2.5D RPG interiors. Check free-license 360° archives before drawing Named Hero or Public Buildings.
- **Vault & Tool Gate (`DG-04`):** Keep `docs/2.5D-plan.pdf`, `studio/app.js`, `proofs/restored-runtime/`, and `archive/main-runtime-f52608e.zip` intact. Keep the `29` scoped Godot 4.7 skills in `.agents/skills/` and keep `godot-ai`, `Phantom Camera 2D`, `Universal LPC`, `OpenPixel Mode 3`, `Sprite-stacking`, and `Animation Principles` uninstalled until their approved slice begins.

## 4. Shared Learning & Director Communication
- **Shared collaboration log:** `docs/DIRECTOR_COLLABORATION_LOG.md` is the single canonical learning log. The agent receiving a correction owns the first reflection and entry (strict read-only reviewers propose entries in chat). Keep Josh's explicit direction separate from agent interpretation.
- **Plain-English handoffs:** Keep replies to Josh short, clear, and free of unexplained studio jargon (`mirror`, `relay`, `writer lock`, `canonical`, `production gate`). Never ask Josh to inspect code, JSON, schemas, hashes, or test logs.
- **In-chat decision cards:** Use clean inline Markdown cards (`[SINGLE CHOICE — PICK 1 ONLY]` or `[MULTIPLE CHOICES ALLOWED]`, mark `★ Producer Suggestion`, end with `✎ Write my own answer / decision`). Keep mobile choice options under 70 characters.
